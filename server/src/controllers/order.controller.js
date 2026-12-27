import mongoose from "mongoose";

import Cart from "../models/cart.model.js";
import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

import StatusCodes from "../constants/statusCodes.js";
import AppError from "../utils/AppError.js";
import sendResponse from "../utils/sendResponse.js";

import {
  buildAppliedCoupon,
  calculateShippingPrice,
  clearUserCart,
  normalizeShippingAddress,
  reserveOrderItemsAndCalculate,
  restoreOrderProductStock,
  restoreReservedStock,
} from "../services/order.service.js";
import {
  sendOrderConfirmationEmail,
  sendOrderStatusUpdateEmail,
} from "../services/email.service.js";

function validateOrderId(orderId, next) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    next(new AppError(StatusCodes.BAD_REQUEST, "Valid orderId is required"));

    return false;
  }

  return true;
}

async function populateOrder(query) {
  return query
    .populate("user", "name email phone")
    .populate("orderItems.product", "name slug");
}

async function createOrderFromCart(req, res, next) {
  const { shippingAddress, paymentMethod } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart || cart.items.length === 0) {
    return next(
      new AppError(StatusCodes.BAD_REQUEST, "Cart is empty", [
        "Add products to cart before creating an order",
      ]),
    );
  }

  let reservedResult;

  try {
    reservedResult = await reserveOrderItemsAndCalculate(cart);
  } catch (error) {
    return next(error);
  }

  const { orderItems, reservedItems, itemsPrice } = reservedResult;

  const shippingPrice = calculateShippingPrice(itemsPrice);
  const taxPrice = 0;
  const appliedCoupon = buildAppliedCoupon(cart);
  const discountPrice = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice - discountPrice;

  let order;

  try {
    order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress: normalizeShippingAddress(shippingAddress),
      paymentMethod,
      paymentInfo: {
        provider: paymentMethod === "cod" ? "cod" : "",
        providerStatus: paymentMethod === "cod" ? "pending" : "",
      },
      paymentStatus: "pending",
      orderStatus: "pending",
      itemsPrice,
      shippingPrice,
      taxPrice,
      discountPrice,
      coupon: appliedCoupon,
      totalPrice,
    });
  } catch (error) {
    await restoreReservedStock(reservedItems);
    return next(error);
  }

  await clearUserCart(req.user._id);

  const populatedOrder = await populateOrder(Order.findById(order._id));

  if (order.coupon?.coupon) {
    await Coupon.findByIdAndUpdate(order.coupon.coupon, {
      $inc: { usedCount: 1 },
    });
  }

  await sendOrderConfirmationEmail(populatedOrder);

  return sendResponse(
    res,
    StatusCodes.CREATED,
    "Order created successfully",
    populatedOrder,
  );
}

async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("orderItems.product", "name slug")
    .lean();

  return sendResponse(
    res,
    StatusCodes.OK,
    "Orders fetched successfully",
    orders,
    {
      count: orders.length,
    },
  );
}

async function getMyOrderById(req, res, next) {
  const { orderId } = req.params;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await populateOrder(
    Order.findOne({
      _id: orderId,
      user: req.user._id,
    }),
  );

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  return sendResponse(res, StatusCodes.OK, "Order fetched successfully", order);
}

async function getAllOrdersForAdmin(req, res) {
  let filter = {};

  if (req.user.isDemo) {
    const demoUsers = await User.find({ isDemo: true }).select("_id").lean();
    filter = { user: { $in: demoUsers.map((u) => u._id) } };
  }

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate("user", "name email phone")
    .populate("orderItems.product", "name slug")
    .lean();

  return sendResponse(
    res,
    StatusCodes.OK,
    "All orders fetched successfully",
    orders,
    {
      count: orders.length,
    },
  );
}

async function getOrderByIdForAdmin(req, res, next) {
  const { orderId } = req.params;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await populateOrder(Order.findById(orderId));

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  if (req.user.isDemo) {
    const owner = await User.findById(order.user?._id || order.user)
      .select("isDemo")
      .lean();

    if (!owner?.isDemo) {
      return next(
        new AppError(
          StatusCodes.FORBIDDEN,
          "Demo admin cannot access real user orders",
        ),
      );
    }
  }

  return sendResponse(res, StatusCodes.OK, "Order fetched successfully", order);
}

async function updateOrderStatusForAdmin(req, res, next) {
  const { orderId } = req.params;
  const { orderStatus } = req.body;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  const previousOrderStatus = order.orderStatus;

  if (order.orderStatus === "delivered" && orderStatus !== "delivered") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Delivered order status cannot be changed",
      ),
    );
  }

  if (order.orderStatus === "cancelled") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Cancelled order status cannot be changed",
      ),
    );
  }

  if (orderStatus === "cancelled") {
    await restoreOrderProductStock(order);
    order.cancelledAt = new Date();
  }

  order.orderStatus = orderStatus;

  if (orderStatus === "delivered") {
    order.deliveredAt = new Date();

    if (order.paymentMethod === "cod") {
      order.paymentStatus = "paid";
      order.paidAt = new Date();
      order.paymentInfo.provider = "cod";
      order.paymentInfo.providerStatus = "paid_on_delivery";
    }
  }

  await order.save({ validateBeforeSave: true });

  const populatedOrder = await populateOrder(Order.findById(order._id));

  if (previousOrderStatus !== populatedOrder.orderStatus) {
    await sendOrderStatusUpdateEmail(populatedOrder, previousOrderStatus);
  }

  return sendResponse(
    res,
    StatusCodes.OK,
    "Order status updated successfully",
    populatedOrder,
  );
}

export {
  createOrderFromCart,
  getMyOrders,
  getMyOrderById,
  getAllOrdersForAdmin,
  getOrderByIdForAdmin,
  updateOrderStatusForAdmin,
};
