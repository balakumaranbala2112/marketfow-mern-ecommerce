import Cart from "../models/cart.model.js";
import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";

import StatusCodes from "../constants/statusCodes.js";
import AppError from "../utils/AppError.js";
import calculateCartTotals from "../utils/calculateCartTotals.js";

const ONLINE_PAYMENT_EXPIRY_MINUTES = 30;

function getProductPrice(product) {
  return product.discountPrice ?? product.price;
}

function getProductImage(product) {
  return product.images?.[0]?.url || "";
}

function calculateShippingPrice(itemsPrice) {
  return itemsPrice >= 5000 ? 0 : 50;
}

function getPaymentExpiryDate() {
  return new Date(Date.now() + ONLINE_PAYMENT_EXPIRY_MINUTES * 60 * 1000);
}

function normalizeShippingAddress(shippingAddress) {
  return {
    fullName: shippingAddress.fullName.trim(),
    phone: shippingAddress.phone.trim(),
    addressLine1: shippingAddress.addressLine1.trim(),
    addressLine2: shippingAddress.addressLine2?.trim() || "",
    city: shippingAddress.city.trim(),
    state: shippingAddress.state.trim(),
    postalCode: shippingAddress.postalCode.trim(),
    country: shippingAddress.country.trim(),
  };
}

function buildAppliedCoupon(cart) {
  if (!cart.coupon) {
    return null;
  }

  return {
    coupon: cart.coupon.coupon,
    code: cart.coupon.code,
    discountType: cart.coupon.discountType,
    discountValue: cart.coupon.discountValue,
    discountAmount: cart.discountPrice || 0,
  };
}

async function restoreReservedStock(reservedItems) {
  for (const item of reservedItems) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: item.quantity },
    });
  }
}

/**
 * Atomically decrements stock for each cart item.
 * If any item fails validation or stock check, restores stock for all previously decremented items.
 */
async function reserveOrderItemsAndCalculate(cart) {
  const orderItems = [];
  const reservedItems = [];
  let itemsPrice = 0;

  try {
    for (const cartItem of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: cartItem.product,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        {
          $inc: { stock: -cartItem.quantity },
        },
        { new: true },
      );

      if (!updatedProduct) {
        const existingProduct = await Product.findById(cartItem.product);

        if (!existingProduct) {
          throw new AppError(
            StatusCodes.NOT_FOUND,
            `Product not found for cart item: ${cartItem.name}`,
          );
        }

        if (!existingProduct.isActive) {
          throw new AppError(
            StatusCodes.BAD_REQUEST,
            `${existingProduct.name} is currently not available`,
          );
        }

        throw new AppError(StatusCodes.BAD_REQUEST, "Insufficient product stock", [
          `${existingProduct.name} has only ${existingProduct.stock} item(s) available`,
        ]);
      }

      reservedItems.push({
        productId: updatedProduct._id,
        quantity: cartItem.quantity,
      });

      const latestPrice = getProductPrice(updatedProduct);
      const subtotal = latestPrice * cartItem.quantity;

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: getProductImage(updatedProduct),
        price: latestPrice,
        quantity: cartItem.quantity,
        subtotal,
      });

      itemsPrice += subtotal;
    }

    return {
      orderItems,
      reservedItems,
      itemsPrice,
    };
  } catch (error) {
    await restoreReservedStock(reservedItems);
    throw error;
  }
}

async function restoreOrderProductStock(order) {
  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      stockRestoredAt: null,
    },
    {
      $set: { stockRestoredAt: new Date() },
    },
    { new: true },
  );

  if (!claimedOrder) {
    return false;
  }

  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }

  order.stockRestoredAt = claimedOrder.stockRestoredAt;

  return true;
}

async function clearUserCart(userId) {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return;
  }

  cart.items = [];
  cart.coupon = null;
  calculateCartTotals(cart);
  await cart.save();
}

/**
 * Atomically marks an unpaid, non-cancelled online order as paid.
 * Ensures coupon usage is incremented and the user's cart is cleared at most once.
 */
async function markOrderPaidAtomically({
  orderId,
  currentOrderStatus,
  paymentId,
  providerStatus,
  signature = null,
  rawResponse = null,
}) {
  const updateFields = {
    paymentStatus: "paid",
    paymentFailureReason: "",
    paidAt: new Date(),
    paymentExpiresAt: null,
    orderStatus:
      currentOrderStatus === "pending" ? "confirmed" : currentOrderStatus,
    "paymentInfo.providerPaymentId": paymentId,
    "paymentInfo.providerStatus": providerStatus,
  };

  if (signature !== null) {
    updateFields["paymentInfo.providerSignature"] = signature;
  }

  if (rawResponse !== null) {
    updateFields["paymentInfo.rawResponse"] = rawResponse;
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      paymentMethod: "online",
      paymentStatus: { $ne: "paid" },
      orderStatus: { $ne: "cancelled" },
    },
    { $set: updateFields },
    { new: true },
  );

  if (!updatedOrder) {
    return null;
  }

  if (updatedOrder.coupon?.coupon) {
    await Coupon.findByIdAndUpdate(updatedOrder.coupon.coupon, {
      $inc: { usedCount: 1 },
    });
  }

  await clearUserCart(updatedOrder.user);

  return updatedOrder;
}

async function cleanupExpiredOnlineOrders() {
  const now = new Date();
  const expiryDate = new Date(
    now.getTime() - ONLINE_PAYMENT_EXPIRY_MINUTES * 60 * 1000,
  );

  const expiredOrders = await Order.find({
    paymentMethod: "online",
    paymentStatus: {
      $in: ["pending", "failed"],
    },
    orderStatus: "pending",
    stockRestoredAt: null,
    $or: [
      {
        paymentExpiresAt: {
          $lte: now,
        },
      },
      {
        createdAt: {
          $lte: expiryDate,
        },
      },
    ],
  })
    .select("_id paymentFailureReason")
    .lean();

  const cleanedOrderIds = [];

  for (const candidate of expiredOrders) {
    // Atomically claim the pending order so concurrent ECS tasks never process it twice.
    const claimedOrder = await Order.findOneAndUpdate(
      {
        _id: candidate._id,
        paymentMethod: "online",
        paymentStatus: { $in: ["pending", "failed"] },
        orderStatus: "pending",
        stockRestoredAt: null,
      },
      {
        $set: {
          paymentStatus: "failed",
          paymentFailureReason:
            candidate.paymentFailureReason ||
            "Payment expired before successful verification",
          orderStatus: "cancelled",
          cancelledAt: now,
          "paymentInfo.providerStatus": "expired_cleanup",
        },
      },
      { returnDocument: "after" },
    );

    if (!claimedOrder) {
      continue;
    }

    await restoreOrderProductStock(claimedOrder);
    cleanedOrderIds.push(claimedOrder._id);
  }

  return cleanedOrderIds;
}

export {
  ONLINE_PAYMENT_EXPIRY_MINUTES,
  buildAppliedCoupon,
  calculateShippingPrice,
  cleanupExpiredOnlineOrders,
  clearUserCart,
  getPaymentExpiryDate,
  markOrderPaidAtomically,
  normalizeShippingAddress,
  reserveOrderItemsAndCalculate,
  restoreOrderProductStock,
  restoreReservedStock,
};
