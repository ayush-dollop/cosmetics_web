const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const connectDB = require("../config/db");
const User = require("../models/user.model");

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME?.trim() || "Administrator";

    if (!adminEmail || !adminPassword) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in BACKEND/.env before creating an admin.");
    }

    if (
      adminPassword.length < 8 ||
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(adminPassword)
    ) {
      throw new Error(
        "ADMIN_PASSWORD must be at least 8 characters and contain uppercase, lowercase and number.",
      );
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    const existingAdmin = await User.findOne({
      email: adminEmail,
    }).select("+tokenVersion");

    if (existingAdmin) {
      existingAdmin.role = "admin";
      existingAdmin.password = hashedPassword;
      existingAdmin.tokenVersion = (existingAdmin.tokenVersion || 0) + 1;
      await existingAdmin.save();

      console.log("Admin account updated/promoted successfully with new password.");
      console.log("Email:", existingAdmin.email);
      process.exit(0);
    }

    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully.");
    console.log("Email:", admin.email);

    process.exit(0);
  } catch (error) {
    console.error("Failed to create admin:", error.message);
    process.exit(1);
  }
};

createAdmin();
