import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

/**
 * Create or promote an admin user via CLI args:
 * node src/scripts/createAdmin.js "<name>" "<email>" "<password>"
 */
const run = async () => {
  const [nameArg, emailArg, passwordArg] = process.argv.slice(2);
  const name = (nameArg || process.env.ADMIN_NAME || "").trim();
  const email = (emailArg || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = passwordArg || process.env.ADMIN_PASSWORD || "";

  if (!name || !email || !password) {
    console.error("Usage: node src/scripts/createAdmin.js <name> <email> <password>");
    process.exit(1);
  }

  await connectDB();

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.name = name;
      existing.password = hashedPassword;
      existing.role = "admin";
      existing.approved = true;
      await existing.save();
      console.log(`Updated existing user "${email}" as approved admin.`);
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
        approved: true,
      });
      console.log(`Created admin user "${email}".`);
    }
  } finally {
    await mongoose.disconnect();
  }
};

run().catch((err) => {
  console.error("Failed to seed admin:", err);
  process.exit(1);
});
