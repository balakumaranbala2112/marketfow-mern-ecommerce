import { connectDB, disconnectDB } from "../src/config/db.js";
import Roles from "../src/constants/roles.js";
import User from "../src/models/user.model.js";

async function seedAdmin() {
  const isProduction = process.env.NODE_ENV === "production";
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@marketflow.com";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD || (isProduction ? "" : "Admin12345");

  if (isProduction && !adminPassword) {
    throw new Error("SEED_ADMIN_PASSWORD is required in production.");
  }

  await connectDB();

  const existingAdmin = await User.findOne({ email: adminEmail });

  if (existingAdmin) {
    console.log("Admin user already exists:");
    console.log(`- Email: ${adminEmail}`);
    await disconnectDB();
    return;
  }

  await User.create({
    name: "MarketFlow Admin",
    email: adminEmail,
    password: adminPassword,
    role: Roles.ADMIN,
    emailVerified: true,
  });

  console.log("Admin user created successfully:");
  console.log(`- Email: ${adminEmail}`);
  console.log(`- Password: ${adminPassword}`);

  await disconnectDB();
}

seedAdmin().catch(async (err) => {
  console.error("Failed to seed admin user:", err.message);
  await disconnectDB();
  process.exit(1);
});
