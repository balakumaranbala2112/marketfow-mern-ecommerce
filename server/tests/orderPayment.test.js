import assert from "node:assert/strict";
import crypto from "node:crypto";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";

// Configure isolated test environment before importing app modules.
process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/marketflow_test_orders";
process.env.JWT_ACCESS_SECRET = "test_jwt_secret_must_be_at_least_32_characters_long";
process.env.RAZORPAY_KEY_ID = "rzp_test_1234567890";
process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_1234567890";
process.env.RAZORPAY_WEBHOOK_SECRET = "rzp_test_webhook_secret_1234567890";
process.env.EMAIL_ENABLED = "false";

let Cart;
let Category;
let Coupon;
let Order;
let Product;
let User;
let WebhookEvent;
let createOrderFromCart;
let verifyRazorpayPayment;
let handleRazorpayWebhook;
let cleanupExpiredOnlineOrders;
let reserveOrderItemsAndCalculate;

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

function createNextCapture() {
  let capturedError = null;
  const next = (err) => {
    capturedError = err;
  };
  return {
    next,
    getError: () => capturedError,
  };
}

const sampleAddress = {
  fullName: "Test Buyer",
  phone: "9876543210",
  addressLine1: "123 Market Street",
  city: "Bengaluru",
  state: "Karnataka",
  postalCode: "560001",
  country: "India",
};

function buildProductPayload({ name, slug, sku, description, price, stock, category }) {
  return {
    name,
    slug,
    sku,
    description,
    price,
    stock,
    category,
    isActive: true,
    images: [
      {
        url: "https://example.com/test-product.jpg",
        publicId: `test_${slug}`,
        alt: name,
      },
    ],
  };
}

describe("P1 Order & Payment Reliability", () => {
  let category;
  let user1;
  let user2;

  before(async () => {
    ({ default: Cart } = await import("../src/models/cart.model.js"));
    ({ default: Category } = await import("../src/models/category.model.js"));
    ({ default: Coupon } = await import("../src/models/coupon.model.js"));
    ({ default: Order } = await import("../src/models/order.model.js"));
    ({ default: Product } = await import("../src/models/product.model.js"));
    ({ default: User } = await import("../src/models/user.model.js"));
    ({ default: WebhookEvent } = await import("../src/models/webhookEvent.model.js"));
    ({ createOrderFromCart } = await import("../src/controllers/order.controller.js"));
    ({ verifyRazorpayPayment } = await import("../src/controllers/payment.controller.js"));
    ({ handleRazorpayWebhook } = await import("../src/controllers/paymentWebhook.controller.js"));
    ({ cleanupExpiredOnlineOrders, reserveOrderItemsAndCalculate } = await import(
      "../src/services/order.service.js"
    ));

    await mongoose.connect(process.env.MONGO_URI);
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await Promise.all([
      Cart.deleteMany({}),
      Category.deleteMany({}),
      Coupon.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
      WebhookEvent.deleteMany({}),
    ]);

    category = await Category.create({
      name: "Electronics",
      slug: "electronics",
    });

    user1 = await User.create({
      name: "Alice Buyer",
      email: "alice@example.com",
      password: "Password123!",
    });

    user2 = await User.create({
      name: "Bob Buyer",
      email: "bob@example.com",
      password: "Password123!",
    });
  });

  it("prevents overselling when two users concurrently buy the last item (stock = 1)", async () => {
    const product = await Product.create(
      buildProductPayload({
        name: "Limited Edition Headphones",
        slug: "limited-edition-headphones",
        sku: "SKU-HEADPHONES-01",
        description: "High quality wireless headphones with limited stock.",
        price: 2000,
        stock: 1,
        category: category._id,
      }),
    );

    await Cart.create([
      {
        user: user1._id,
        items: [
          {
            product: product._id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            quantity: 1,
            subtotal: product.price,
          },
        ],
        totalItems: 1,
        subtotal: product.price,
        totalPrice: product.price,
      },
      {
        user: user2._id,
        items: [
          {
            product: product._id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            quantity: 1,
            subtotal: product.price,
          },
        ],
        totalItems: 1,
        subtotal: product.price,
        totalPrice: product.price,
      },
    ]);

    const res1 = createMockRes();
    const res2 = createMockRes();
    const cap1 = createNextCapture();
    const cap2 = createNextCapture();

    await Promise.all([
      createOrderFromCart(
        { user: user1, body: { shippingAddress: sampleAddress, paymentMethod: "cod" } },
        res1,
        cap1.next,
      ),
      createOrderFromCart(
        { user: user2, body: { shippingAddress: sampleAddress, paymentMethod: "cod" } },
        res2,
        cap2.next,
      ),
    ]);

    const results = [
      { res: res1, err: cap1.getError() },
      { res: res2, err: cap2.getError() },
    ];

    const successes = results.filter((r) => !r.err && r.res.statusCode === 201);
    const failures = results.filter((r) => r.err && r.err.statusCode === 400);

    assert.equal(successes.length, 1, "Exactly one user should succeed");
    assert.equal(failures.length, 1, "Exactly one user should fail with 400");

    const updatedProduct = await Product.findById(product._id);
    assert.equal(updatedProduct.stock, 0, "Stock must be 0 and never negative");
  });

  it("restores stock for already-reduced items if a subsequent item fails", async () => {
    const productA = await Product.create(
      buildProductPayload({
        name: "Mechanical Keyboard",
        slug: "mechanical-keyboard",
        sku: "SKU-KEYBOARD-01",
        description: "Tactile mechanical keyboard for developers.",
        price: 3000,
        stock: 3,
        category: category._id,
      }),
    );

    const productB = await Product.create(
      buildProductPayload({
        name: "Out of Stock Mouse",
        slug: "out-of-stock-mouse",
        sku: "SKU-MOUSE-01",
        description: "Ergonomic wireless mouse currently out of stock.",
        price: 1500,
        stock: 0,
        category: category._id,
      }),
    );

    const cart = await Cart.create({
      user: user1._id,
      items: [
        {
          product: productA._id,
          name: productA.name,
          price: productA.price,
          stock: productA.stock,
          quantity: 2,
          subtotal: productA.price * 2,
        },
        {
          product: productB._id,
          name: productB.name,
          price: productB.price,
          stock: productB.stock,
          quantity: 1,
          subtotal: productB.price,
        },
      ],
      totalItems: 3,
      subtotal: 7500,
      totalPrice: 7500,
    });

    await assert.rejects(
      () => reserveOrderItemsAndCalculate(cart),
      (err) => err.statusCode === 400,
    );

    const refreshedA = await Product.findById(productA._id);
    assert.equal(refreshedA.stock, 3, "Product A stock must be restored to 3");
  });

  it("clears the cart only after payment succeeds and counts coupon usage once under concurrent verify + webhook", async () => {
    const product = await Product.create(
      buildProductPayload({
        name: "Studio Monitor",
        slug: "studio-monitor",
        sku: "SKU-MONITOR-01",
        description: "Reference studio monitor speaker for audio mixing.",
        price: 6000,
        stock: 5,
        category: category._id,
      }),
    );

    const coupon = await Coupon.create({
      code: "SAVE500",
      discountType: "fixed",
      discountValue: 500,
      usedCount: 0,
    });

    await Cart.create({
      user: user1._id,
      items: [
        {
          product: product._id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          quantity: 1,
          subtotal: product.price,
        },
      ],
      coupon: {
        coupon: coupon._id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      totalItems: 1,
      subtotal: 6000,
      discountPrice: 500,
      totalPrice: 5500,
    });

    const rzpOrderId = "order_test_12345";
    const rzpPaymentId = "pay_test_12345";

    const order = await Order.create({
      user: user1._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: 1,
          subtotal: 6000,
        },
      ],
      shippingAddress: sampleAddress,
      paymentMethod: "online",
      paymentInfo: {
        provider: "razorpay",
        providerOrderId: rzpOrderId,
        providerStatus: "created",
      },
      paymentStatus: "pending",
      orderStatus: "pending",
      itemsPrice: 6000,
      shippingPrice: 0,
      taxPrice: 0,
      discountPrice: 500,
      coupon: {
        coupon: coupon._id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: 500,
      },
      totalPrice: 5500,
    });

    // Cart must still exist before payment succeeds.
    const cartBeforePay = await Cart.findOne({ user: user1._id });
    assert.equal(cartBeforePay.items.length, 1);

    const signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest("hex");

    const webhookPayload = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: rzpPaymentId,
            order_id: rzpOrderId,
            amount: 550000,
            status: "captured",
          },
        },
      },
    });
    const rawBody = Buffer.from(webhookPayload, "utf8");
    const webhookSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    const verifyRes = createMockRes();
    const verifyCap = createNextCapture();
    const webhookRes = createMockRes();
    const webhookCap = createNextCapture();

    await Promise.all([
      verifyRazorpayPayment(
        {
          user: user1,
          body: {
            orderId: order._id.toString(),
            razorpay_order_id: rzpOrderId,
            razorpay_payment_id: rzpPaymentId,
            razorpay_signature: signature,
          },
        },
        verifyRes,
        verifyCap.next,
      ),
      handleRazorpayWebhook(
        {
          headers: {
            "x-razorpay-signature": webhookSignature,
            "x-razorpay-event-id": "evt_concurrent_1",
          },
          body: rawBody,
        },
        webhookRes,
        webhookCap.next,
      ),
    ]);

    const updatedCoupon = await Coupon.findById(coupon._id);
    assert.equal(updatedCoupon.usedCount, 1, "Coupon usage must be counted exactly once");

    const cartAfterPay = await Cart.findOne({ user: user1._id });
    assert.equal(cartAfterPay.items.length, 0, "Cart must be cleared after payment succeeds");
  });

  it("flags and attempts refund when a late payment webhook arrives for a cancelled order", async () => {
    const product = await Product.create(
      buildProductPayload({
        name: "USB-C Hub",
        slug: "usb-c-hub",
        sku: "SKU-HUB-01",
        description: "Multi-port USB-C hub with HDMI and Ethernet.",
        price: 1200,
        stock: 5,
        category: category._id,
      }),
    );

    const rzpOrderId = "order_cancelled_1";
    const rzpPaymentId = "pay_late_1";

    const order = await Order.create({
      user: user1._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: 1,
          subtotal: 1200,
        },
      ],
      shippingAddress: sampleAddress,
      paymentMethod: "online",
      paymentInfo: {
        provider: "razorpay",
        providerOrderId: rzpOrderId,
        providerStatus: "expired_cleanup",
      },
      paymentStatus: "failed",
      orderStatus: "cancelled",
      cancelledAt: new Date(),
      itemsPrice: 1200,
      shippingPrice: 50,
      totalPrice: 1250,
    });

    const webhookPayload = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: rzpPaymentId,
            order_id: rzpOrderId,
            amount: 125000,
            status: "captured",
          },
        },
      },
    });
    const rawBody = Buffer.from(webhookPayload, "utf8");
    const webhookSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    const webhookRes = createMockRes();
    const webhookCap = createNextCapture();

    await handleRazorpayWebhook(
      {
        headers: {
          "x-razorpay-signature": webhookSignature,
          "x-razorpay-event-id": "evt_late_payment_1",
        },
        body: rawBody,
      },
      webhookRes,
      webhookCap.next,
    );

    assert.equal(webhookCap.getError(), null);
    assert.equal(webhookRes.statusCode, 200);
    assert.equal(webhookRes.body.data.flagged, true);

    const updatedOrder = await Order.findById(order._id);
    assert.ok(updatedOrder.latePaymentFlaggedAt, "Order must be flagged for late payment");
    assert.equal(updatedOrder.paymentInfo.providerPaymentId, rzpPaymentId);
    assert.ok(
      ["processed", "failed"].includes(updatedOrder.refundStatus),
      "Refund attempt must be recorded",
    );
  });

  it("expires unpaid online orders automatically and restores stock", async () => {
    const product = await Product.create(
      buildProductPayload({
        name: "Smart Watch",
        slug: "smart-watch",
        sku: "SKU-WATCH-01",
        description: "Fitness tracking smartwatch with heart rate monitor.",
        price: 4000,
        stock: 4,
        category: category._id,
      }),
    );

    const expiredOrder = await Order.create({
      user: user1._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: 1,
          subtotal: 4000,
        },
      ],
      shippingAddress: sampleAddress,
      paymentMethod: "online",
      paymentInfo: {
        provider: "razorpay",
        providerOrderId: "order_expired_1",
        providerStatus: "created",
      },
      paymentStatus: "pending",
      paymentExpiresAt: new Date(Date.now() - 60 * 1000),
      orderStatus: "pending",
      itemsPrice: 4000,
      shippingPrice: 50,
      totalPrice: 4050,
    });

    const cleanedIds = await cleanupExpiredOnlineOrders();
    assert.equal(cleanedIds.length, 1);
    assert.equal(cleanedIds[0].toString(), expiredOrder._id.toString());

    const updatedOrder = await Order.findById(expiredOrder._id);
    assert.equal(updatedOrder.orderStatus, "cancelled");
    assert.equal(updatedOrder.paymentStatus, "failed");
    assert.ok(updatedOrder.stockRestoredAt);

    const updatedProduct = await Product.findById(product._id);
    assert.equal(updatedProduct.stock, 5);
  });
});
