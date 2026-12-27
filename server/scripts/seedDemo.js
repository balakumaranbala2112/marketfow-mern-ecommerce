import mongoose from "mongoose";

import { connectDB } from "../src/config/db.js";
import Roles from "../src/constants/roles.js";
import User from "../src/models/user.model.js";

const DEMO_ACCOUNTS = [
  {
    name: "Demo Customer",
    email: process.env.DEMO_CUSTOMER_EMAIL || "demo.customer@marketflow.com",
    password: process.env.DEMO_CUSTOMER_PASSWORD || "DemoUser@123",
    role: Roles.CUSTOMER,
    phone: "9000000001",
  },
  {
    name: "Demo Admin",
    email: process.env.DEMO_ADMIN_EMAIL || "demo.admin@marketflow.com",
    password: process.env.DEMO_ADMIN_PASSWORD || "DemoAdmin@123",
    role: Roles.ADMIN,
    phone: "9000000002",
  },
];

async function upsertDemoUser(account) {
  const existingUser = await User.findOne({ email: account.email });

  if (existingUser) {
    existingUser.name = account.name;
    existingUser.role = account.role;
    existingUser.phone = account.phone;
    existingUser.isDemo = true;
    existingUser.isBlocked = false;
    existingUser.emailVerified = true;
    await existingUser.save({ validateBeforeSave: false });
    return { action: "updated", email: account.email, role: account.role };
  }

  await User.create({
    ...account,
    isDemo: true,
    isBlocked: false,
    emailVerified: true,
  });

  return { action: "created", email: account.email, role: account.role };
}

async function seedDemoAccounts() {
  await connectDB();

  for (const account of DEMO_ACCOUNTS) {
    const result = await upsertDemoUser(account);
    console.log(
      `Demo ${result.role} ${result.action}: ${result.email}`,
    );
  }

  await mongoose.disconnect();
}

seedDemoAccounts().catch(async (error) => {
  console.error("Failed to seed demo accounts:", error);
  await mongoose.disconnect();
  process.exit(1);
});
