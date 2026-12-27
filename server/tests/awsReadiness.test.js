import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";

process.env.NODE_ENV = "production";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/marketflow_test_aws";
process.env.JWT_ACCESS_SECRET = "test_jwt_secret_must_be_at_least_32_characters_long";
process.env.TRUST_PROXY_HOPS = "2";
process.env.GLOBAL_RATE_LIMIT_MAX_REQUESTS = "3";
process.env.GLOBAL_RATE_LIMIT_WINDOW_MINUTES = "1";
process.env.EMAIL_ENABLED = "false";

let app;
let server;
let baseUrl;
let Category;
let Order;
let Product;
let User;
let cleanupExpiredOnlineOrders;

describe("AWS Readiness: Proxy, Rate Limiting, Health & Multi-Task Cleanup", () => {
  before(async () => {
    ({ default: app } = await import("../src/app.js"));
    ({ default: Category } = await import("../src/models/category.model.js"));
    ({ default: Order } = await import("../src/models/order.model.js"));
    ({ default: Product } = await import("../src/models/product.model.js"));
    ({ default: User } = await import("../src/models/user.model.js"));
    ({ cleanupExpiredOnlineOrders } = await import("../src/services/order.service.js"));

    await mongoose.connect(process.env.MONGO_URI);
    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  });

  beforeEach(async () => {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    await Promise.all([
      Category.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  it("trusts 2 proxy hops (CloudFront + ALB) and rate-limits by real client IP", async () => {
    // 3 requests from real client 203.0.113.10 behind CloudFront (198.51.100.20)
    for (let i = 0; i < 3; i++) {
      const res = await fetch(`${baseUrl}/api/v1/products`, {
        headers: { "X-Forwarded-For": "203.0.113.10, 198.51.100.20" },
      });
      assert.equal(res.status, 200);
    }

    // 4th request from same real client IP must be rate limited (429)
    const blockedRes = await fetch(`${baseUrl}/api/v1/products`, {
      headers: { "X-Forwarded-For": "203.0.113.10, 198.51.100.20" },
    });
    assert.equal(blockedRes.status, 429);

    // Different real client IP behind the same CloudFront edge IP must still succeed (200)
    const otherClientRes = await fetch(`${baseUrl}/api/v1/products`, {
      headers: { "X-Forwarded-For": "203.0.113.11, 198.51.100.20" },
    });
    assert.equal(otherClientRes.status, 200);
  });

  it("returns 200 on /health when DB is up and 503 when DB is disconnected", async () => {
    const okRes = await fetch(`${baseUrl}/health`);
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.data.status, "OK");

    await mongoose.disconnect();
    const downRes = await fetch(`${baseUrl}/health`);
    assert.equal(downRes.status, 503);
    const downJson = await downRes.json();
    assert.equal(downJson.data.status, "ERROR");

    await mongoose.connect(process.env.MONGO_URI);
  });

  it("claims expired orders atomically so concurrent cleanup tasks restore stock only once", async () => {
    const category = await Category.create({ name: "Audio", slug: "audio" });
    const user = await User.create({
      name: "Buyer",
      email: "buyer@example.com",
      password: "Password123!",
    });
    const product = await Product.create({
      name: "Speaker",
      slug: "speaker",
      sku: "SKU-SPK-1",
      description: "Wireless portable Bluetooth speaker.",
      price: 2000,
      stock: 4,
      category: category._id,
      isActive: true,
      images: [{ url: "https://example.com/s.jpg", publicId: "s1" }],
    });

    await Order.create({
      user: user._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          price: 2000,
          quantity: 1,
          subtotal: 2000,
        },
      ],
      shippingAddress: {
        fullName: "Buyer",
        phone: "9876543210",
        addressLine1: "123 Street",
        city: "Bengaluru",
        state: "KA",
        postalCode: "560001",
        country: "India",
      },
      paymentMethod: "online",
      paymentInfo: { provider: "razorpay", providerOrderId: "order_conc_1" },
      paymentStatus: "pending",
      paymentExpiresAt: new Date(Date.now() - 60000),
      orderStatus: "pending",
      itemsPrice: 2000,
      totalPrice: 2000,
    });

    const [cleanedA, cleanedB] = await Promise.all([
      cleanupExpiredOnlineOrders(),
      cleanupExpiredOnlineOrders(),
    ]);

    assert.equal(cleanedA.length + cleanedB.length, 1, "Only one task should claim the order");
    const refreshed = await Product.findById(product._id);
    assert.equal(refreshed.stock, 5, "Stock must be restored exactly once");
  });
});
