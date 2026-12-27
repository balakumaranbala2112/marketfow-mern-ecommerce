import mongoose from "mongoose";

import createRazorpayInstance from "../config/razorpay.js";
import env from "../config/env.js";

import Cart from "../models/cart.model.js";
import Order from "../models/order.model.js";

import StatusCodes from "../constants/statusCodes.js";
import AppError from "../utils/AppError.js";
import calculateCartTotals from "../utils/calculateCartTotals.js";
import sendResponse from "../utils/sendResponse.js";

import {
  buildAppliedCoupon,
  calculateShippingPrice,
  cleanupExpiredOnlineOrders,
  getPaymentExpiryDate,
  markOrderPaidAtomically,
  normalizeShippingAddress,
  reserveOrderItemsAndCalculate,
  restoreReservedStock,
} from "../services/order.service.js";
import {
  convertRupeesToPaise,
  verifyRazorpaySignature,
} from "../utils/razorpay.js";

function ensureRazorpayConfigured(next) {
  const { keyId, keySecret } = env.payment.razorpay;

  if (
    !keyId ||
    !keySecret ||
    keyId.startsWith("your_") ||
    keySecret.startsWith("your_")
  ) {
    next(
      new AppError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Razorpay payment gateway is not configured with valid API keys. Please update RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env",
      ),
    );

    return false;
  }

  return true;
}

function validateOrderId(orderId, next) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    next(new AppError(StatusCodes.BAD_REQUEST, "Valid orderId is required"));

    return false;
  }

  return true;
}

async function populateOrder(orderId) {
  return Order.findById(orderId)
    .populate("user", "name email phone")
    .populate("orderItems.product", "name slug");
}

async function createRazorpayProviderOrder({ amount, receipt }) {
  try {
    const razorpay = createRazorpayInstance();

    return await razorpay.orders.create({
      amount: convertRupeesToPaise(amount),
      currency: env.payment.razorpay.currency,
      receipt,
    });
  } catch (error) {
    throw new AppError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      `Razorpay gateway error: ${error.error?.description || error.message || "Invalid Razorpay API credentials"}`,
    );
  }
}

async function createRazorpayOrderFromCart(req, res, next) {
  if (!ensureRazorpayConfigured(next)) {
    return;
  }

  const { shippingAddress } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart || cart.items.length === 0) {
    return next(
      new AppError(StatusCodes.BAD_REQUEST, "Cart is empty", [
        "Add products to cart before creating Razorpay order",
      ]),
    );
  }

  calculateCartTotals(cart);

  let reservedResult;

  try {
    reservedResult = await reserveOrderItemsAndCalculate(cart);
  } catch (error) {
    return next(error);
  }

  const { orderItems, reservedItems, itemsPrice } = reservedResult;

  const shippingPrice = calculateShippingPrice(itemsPrice);
  const taxPrice = 0;
  const discountPrice = cart.discountPrice || 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice - discountPrice;

  if (totalPrice <= 0) {
    await restoreReservedStock(reservedItems);
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Order total must be greater than zero",
      ),
    );
  }

  const receipt = `mf_${Date.now()}`;

  let razorpayOrder;
  let order;

  try {
    razorpayOrder = await createRazorpayProviderOrder({
      amount: totalPrice,
      receipt,
    });

    order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress: normalizeShippingAddress(shippingAddress),
      paymentMethod: "online",
      paymentInfo: {
        provider: "razorpay",
        providerOrderId: razorpayOrder.id,
        providerStatus: razorpayOrder.status,
        receipt,
        rawResponse: razorpayOrder,
      },
      paymentStatus: "pending",
      paymentFailureReason: "",
      paymentRetryCount: 0,
      paymentExpiresAt: getPaymentExpiryDate(),
      orderStatus: "pending",
      itemsPrice,
      shippingPrice,
      taxPrice,
      discountPrice,
      coupon: buildAppliedCoupon(cart),
      totalPrice,
    });
  } catch (error) {
    await restoreReservedStock(reservedItems);
    return next(error);
  }

  const populatedOrder = await populateOrder(order._id);

  return sendResponse(
    res,
    StatusCodes.CREATED,
    "Razorpay order created successfully",
    {
      order: populatedOrder,
      razorpay: {
        keyId: env.payment.razorpay.keyId,
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    },
  );
}

async function verifyRazorpayPayment(req, res, next) {
  if (!ensureRazorpayConfigured(next)) {
    return;
  }

  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
  });

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  if (order.paymentMethod !== "online") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "This order is not an online payment order",
      ),
    );
  }

  if (order.paymentInfo.provider !== "razorpay") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "This order is not linked with Razorpay",
      ),
    );
  }

  if (order.paymentStatus === "paid") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Order payment is already verified",
      ),
    );
  }

  if (order.orderStatus === "cancelled") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Cancelled order cannot be verified",
      ),
    );
  }

  if (order.paymentInfo.providerOrderId !== razorpay_order_id) {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Razorpay order id does not match local order",
      ),
    );
  }

  const isValidSignature = verifyRazorpaySignature({
    razorpayOrderId: order.paymentInfo.providerOrderId,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!isValidSignature) {
    order.paymentStatus = "failed";
    order.paymentFailureReason = "Invalid Razorpay payment signature";
    order.paymentInfo.providerStatus = "signature_verification_failed";

    await order.save({ validateBeforeSave: false });

    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Invalid Razorpay payment signature",
      ),
    );
  }

  const paidOrder = await markOrderPaidAtomically({
    orderId: order._id,
    currentOrderStatus: order.orderStatus,
    paymentId: razorpay_payment_id,
    providerStatus: "verified",
    signature: razorpay_signature,
  });

  if (!paidOrder) {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Order payment is already verified or cancelled",
      ),
    );
  }

  const populatedOrder = await populateOrder(paidOrder._id);

  return sendResponse(
    res,
    StatusCodes.OK,
    "Razorpay payment verified successfully",
    {
      order: populatedOrder,
    },
  );
}

async function markRazorpayPaymentFailed(req, res, next) {
  const { orderId, razorpay_order_id, razorpay_payment_id, reason } = req.body;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
  });

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  if (order.paymentMethod !== "online") {
    return next(
      new AppError( 
        StatusCodes.BAD_REQUEST,
        "This order is not an online payment order",
      ),
    );
  }

  if (order.paymentStatus === "paid") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Paid order cannot be marked as failed",
      ),
    );
  }

  if (order.orderStatus === "cancelled") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Cancelled order cannot be marked as failed",
      ),
    );
  }

  if (order.paymentInfo.providerOrderId !== razorpay_order_id) {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Razorpay order id does not match local order",
      ),
    );
  }

  order.paymentStatus = "failed";
  order.paymentFailureReason =
    reason?.trim() || "Razorpay payment failed or was cancelled by user";
  order.paymentInfo.providerStatus = "failed";

  if (razorpay_payment_id) {
    order.paymentInfo.providerPaymentId = razorpay_payment_id;
  }

  await order.save({ validateBeforeSave: false });

  const populatedOrder = await populateOrder(order._id);

  return sendResponse(
    res,
    StatusCodes.OK,
    "Razorpay payment marked as failed",
    {
      order: populatedOrder,
    },
  );
}

async function retryRazorpayPayment(req, res, next) {
  if (!ensureRazorpayConfigured(next)) {
    return;
  }

  const { orderId } = req.params;

  if (!validateOrderId(orderId, next)) {
    return;
  }

  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
  });

  if (!order) {
    return next(new AppError(StatusCodes.NOT_FOUND, "Order not found"));
  }

  if (order.paymentMethod !== "online") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Only online payment orders can be retried",
      ),
    );
  }

  if (order.paymentStatus === "paid") {
    return next(
      new AppError(StatusCodes.BAD_REQUEST, "Paid order cannot be retried"),
    );
  }

  if (order.orderStatus === "cancelled") {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Cancelled order cannot be retried",
      ),
    );
  }

  if (order.stockRestoredAt) {
    return next(
      new AppError(
        StatusCodes.BAD_REQUEST,
        "Order stock was already restored. Create a new order instead.",
      ),
    );
  }

  const receipt = `mf_retry_${Date.now()}`;

  const razorpayOrder = await createRazorpayProviderOrder({
    amount: order.totalPrice,
    receipt,
  });

  order.paymentStatus = "pending";
  order.paymentFailureReason = "";
  order.paymentRetryCount += 1;
  order.paymentExpiresAt = getPaymentExpiryDate();

  order.paymentInfo.provider = "razorpay";
  order.paymentInfo.providerOrderId = razorpayOrder.id;
  order.paymentInfo.providerPaymentId = "";
  order.paymentInfo.providerSignature = "";
  order.paymentInfo.providerStatus = razorpayOrder.status;
  order.paymentInfo.receipt = receipt;
  order.paymentInfo.rawResponse = razorpayOrder;

  await order.save({ validateBeforeSave: false });

  const populatedOrder = await populateOrder(order._id);

  return sendResponse(
    res,
    StatusCodes.OK,
    "Razorpay payment retry created successfully",
    {
      order: populatedOrder,
      razorpay: {
        keyId: env.payment.razorpay.keyId,
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    },
  );
}

async function cleanupPendingOnlineOrders(req, res) {
  const cleanedOrders = await cleanupExpiredOnlineOrders();

  return sendResponse(
    res,
    StatusCodes.OK,
    "Pending online payment orders cleaned successfully",
    {
      cleanedCount: cleanedOrders.length,
      cleanedOrderIds: cleanedOrders,
    },
  );
}

export {
  createRazorpayOrderFromCart,
  verifyRazorpayPayment,
  markRazorpayPaymentFailed,
  retryRazorpayPayment,
  cleanupPendingOnlineOrders,
};
