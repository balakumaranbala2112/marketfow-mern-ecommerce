import assert from "node:assert/strict";
import crypto from "node:crypto";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/marketflow_test_demo";
process.env.JWT_ACCESS_SECRET = "test_jwt_secret_must_be_at_least_32_characters_long";
process.env.EMAIL_ENABLED = "false";
process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = "500";
process.env.GLOBAL_RATE_LIMIT_MAX_REQUESTS = "1000";

let app;
let server;
let baseUrl;
let Category;
let Order;
let Product;
let User;
let signAccessToken;

async function apiRequest(path, { method = "GET", token = null, body = null } = {}) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

describe("Demo Account Enforcement & Privacy (403)", () => {
  let demoCustomer;
  let demoAdmin;
  let realCustomer;
  let demoCustomerToken;
  let demoAdminToken;
  let category;
  let product;
  let realOrder;

  before(async () => {
    ({ default: app } = await import("../src/app.js"));
    ({ default: Category } = await import("../src/models/category.model.js"));
    ({ default: Order } = await import("../src/models/order.model.js"));
    ({ default: Product } = await import("../src/models/product.model.js"));
    ({ default: User } = await import("../src/models/user.model.js"));
    ({ signAccessToken } = await import("../src/utils/token.js"));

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
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await Promise.all([
      Category.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
    ]);

    demoCustomer = await User.create({
      name: "Demo Customer",
      email: "demo.customer@marketflow.com",
      password: "DemoUser@123",
      role: "customer",
      isDemo: true,
    });

    demoAdmin = await User.create({
      name: "Demo Admin",
      email: "demo.admin@marketflow.com",
      password: "DemoAdmin@123",
      role: "admin",
      isDemo: true,
    });

    realCustomer = await User.create({
      name: "Real Private User",
      email: "real.private@example.com",
      password: "Password123!",
      role: "customer",
      isDemo: false,
      phone: "9998887776",
    });

    demoCustomerToken = signAccessToken({
      userId: demoCustomer._id.toString(),
      role: demoCustomer.role,
    });

    demoAdminToken = signAccessToken({
      userId: demoAdmin._id.toString(),
      role: demoAdmin.role,
    });

    category = await Category.create({
      name: "Audio",
      slug: "audio",
    });

    product = await Product.create({
      name: "Studio Headphones",
      slug: "studio-headphones",
      sku: "SKU-AUDIO-01",
      description: "Professional wired studio headphones.",
      price: 2500,
      stock: 10,
      category: category._id,
      isActive: true,
      images: [
        {
          url: "https://example.com/headphones.jpg",
          publicId: "headphones_1",
          alt: "Studio Headphones",
        },
      ],
    });

    realOrder = await Order.create({
      user: realCustomer._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          price: 2500,
          quantity: 1,
          subtotal: 2500,
        },
      ],
      shippingAddress: {
        fullName: "Real Private User",
        phone: "9998887776",
        addressLine1: "42 Private Lane",
        city: "Mumbai",
        state: "Maharashtra",
        postalCode: "400001",
        country: "India",
      },
      paymentMethod: "cod",
      itemsPrice: 2500,
      shippingPrice: 50,
      totalPrice: 2550,
    });
  });

  it("blocks profile, password, avatar, and password-reset mutations for both demo accounts with 403", async () => {
    const rawResetToken = "demo_reset_token_123";
    const hashedResetToken = crypto
      .createHash("sha256")
      .update(rawResetToken)
      .digest("hex");

    demoCustomer.passwordResetToken = hashedResetToken;
    demoCustomer.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
    await demoCustomer.save({ validateBeforeSave: false });

    const checks = [
      // Demo customer blocked account mutations
      ["PUT /users/profile (demo customer)", "/api/v1/users/profile", "PUT", demoCustomerToken, { name: "Changed" }],
      ["PUT /users/change-password (demo customer)", "/api/v1/users/change-password", "PUT", demoCustomerToken, { currentPassword: "DemoUser@123", newPassword: "NewPassword123!" }],
      ["POST /users/avatar (demo customer)", "/api/v1/users/avatar", "POST", demoCustomerToken, null],
      ["DELETE /users/avatar (demo customer)", "/api/v1/users/avatar", "DELETE", demoCustomerToken, null],
      ["POST /auth/forgot-password (demo customer)", "/api/v1/auth/forgot-password", "POST", null, { email: demoCustomer.email }],
      ["POST /auth/reset-password (demo customer)", `/api/v1/auth/reset-password/${rawResetToken}`, "POST", null, { password: "NewPassword123!", confirmPassword: "NewPassword123!" }],

      // Demo admin blocked account mutations
      ["PUT /users/profile (demo admin)", "/api/v1/users/profile", "PUT", demoAdminToken, { name: "Changed" }],
      ["PUT /users/change-password (demo admin)", "/api/v1/users/change-password", "PUT", demoAdminToken, { currentPassword: "DemoAdmin@123", newPassword: "NewPassword123!" }],
      ["POST /users/avatar (demo admin)", "/api/v1/users/avatar", "POST", demoAdminToken, null],
      ["DELETE /users/avatar (demo admin)", "/api/v1/users/avatar", "DELETE", demoAdminToken, null],
      ["POST /auth/forgot-password (demo admin)", "/api/v1/auth/forgot-password", "POST", null, { email: demoAdmin.email }],
    ];

    for (const [label, path, method, token, body] of checks) {
      const res = await apiRequest(path, { method, token, body });
      assert.equal(res.status, 403, `${label} expected 403, got ${res.status}`);
    }
  });

  it("blocks all admin write operations for demo admin with 403", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const adminWriteChecks = [
      ["POST /products", "/api/v1/products", "POST", { name: "Test" }],
      ["PUT /products/:id", `/api/v1/products/${product._id}`, "PUT", { name: "Updated" }],
      ["DELETE /products/:id", `/api/v1/products/${product._id}`, "DELETE", null],
      ["POST /products/:id/images", `/api/v1/products/${product._id}/images`, "POST", null],
      ["DELETE /products/:id/images", `/api/v1/products/${product._id}/images`, "DELETE", { publicId: "x" }],
      ["POST /categories", "/api/v1/categories", "POST", { name: "New Cat" }],
      ["PUT /categories/:id", `/api/v1/categories/${category._id}`, "PUT", { name: "Updated" }],
      ["DELETE /categories/:id", `/api/v1/categories/${category._id}`, "DELETE", null],
      ["POST /categories/:id/image", `/api/v1/categories/${category._id}/image`, "POST", null],
      ["DELETE /categories/:id/image", `/api/v1/categories/${category._id}/image`, "DELETE", null],
      ["POST /coupons/admin", "/api/v1/coupons/admin", "POST", { code: "DEMO10" }],
      ["PUT /orders/admin/:id/status", `/api/v1/orders/admin/${realOrder._id}/status`, "PUT", { orderStatus: "confirmed" }],
      ["PUT /payments/admin/cleanup-pending-online-orders", "/api/v1/payments/admin/cleanup-pending-online-orders", "PUT", null],
      ["PUT /users/admin/:id/block", `/api/v1/users/admin/${realCustomer._id}/block`, "PUT", null],
      ["PUT /users/admin/:id/unblock", `/api/v1/users/admin/${fakeId}/unblock`, "PUT", null],
    ];

    for (const [label, path, method, body] of adminWriteChecks) {
      const res = await apiRequest(path, { method, token: demoAdminToken, body });
      assert.equal(res.status, 403, `${label} expected 403, got ${res.status}`);
    }
  });

  it("hides real users' personal data from demo admin and blocks direct lookups with 403", async () => {
    const usersRes = await apiRequest("/api/v1/users/admin", { token: demoAdminToken });
    assert.equal(usersRes.status, 200);
    const emails = usersRes.data.data.map((u) => u.email);
    assert.ok(!emails.includes(realCustomer.email), "Real user email must not appear in demo admin user list");
    assert.ok(emails.includes(demoCustomer.email));

    const realUserDetailRes = await apiRequest(`/api/v1/users/admin/${realCustomer._id}`, {
      token: demoAdminToken,
    });
    assert.equal(realUserDetailRes.status, 403);

    const ordersRes = await apiRequest("/api/v1/orders/admin", { token: demoAdminToken });
    assert.equal(ordersRes.status, 200);
    assert.equal(ordersRes.data.data.length, 0, "Real user orders must not appear for demo admin");

    const realOrderDetailRes = await apiRequest(`/api/v1/orders/admin/${realOrder._id}`, {
      token: demoAdminToken,
    });
    assert.equal(realOrderDetailRes.status, 403);

    const summaryRes = await apiRequest("/api/v1/dashboard/admin/summary", { token: demoAdminToken });
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.data.data.users.totalUsers, 2, "Dashboard summary must only count demo users");
    assert.equal(summaryRes.data.data.orders.totalOrders, 0, "Dashboard summary must not count real user orders");
  });
});
