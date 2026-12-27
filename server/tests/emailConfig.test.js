import assert from "node:assert/strict";
import { describe, it } from "node:test";
import nodemailer from "nodemailer";

process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/marketflow_test_email";
process.env.JWT_ACCESS_SECRET = "test_jwt_secret_must_be_at_least_32_characters_long";
process.env.EMAIL_ENABLED = "true";
process.env.EMAIL_HOST = "smtp.example.com";
process.env.EMAIL_PORT = "587";
process.env.EMAIL_USER = "user@example.com";
process.env.EMAIL_PASS = "test_pass";

describe("Nodemailer v11 Email Configuration", () => {
  it("creates a valid transporter and sends mail via streamTransport", async () => {
    const { createEmailTransporter, getEmailFromAddress, isEmailConfigured } =
      await import("../src/config/email.js");

    assert.equal(isEmailConfigured(), true);
    assert.match(getEmailFromAddress(), /MarketFlow/);

    const appTransporter = createEmailTransporter();
    assert.equal(typeof appTransporter.sendMail, "function");

    const streamTransporter = nodemailer.createTransport({
      streamTransport: true,
      newline: "unix",
    });

    const info = await streamTransporter.sendMail({
      from: getEmailFromAddress(),
      to: "customer@example.com",
      subject: "MarketFlow Email Check",
      text: "Hello from MarketFlow",
    });

    assert.ok(info.messageId);
  });
});
