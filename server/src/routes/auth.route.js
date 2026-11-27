// src/routes/auth.route.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const PUBLIC_ROLES = ["farmer", "customer"];

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, farmerDetails, customerDetails, adminInviteCode } = req.body;

    if (!name?.trim() || !email?.trim() || !password || !role) {
      return res.status(400).json({ message: "Name, email, password, and role are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (role === "admin") {
      const configuredCode = process.env.ADMIN_INVITE_CODE;
      if (!configuredCode || adminInviteCode !== configuredCode) {
        return res.status(403).json({ message: "Admin registration is restricted" });
      }
    } else if (!PUBLIC_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role selected" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      approved: role === "admin",
    };

    if (role === "farmer" && farmerDetails && typeof farmerDetails === "object") {
      userData.farmerDetails = {
        location: farmerDetails.location?.trim() || "",
        contact: farmerDetails.contact?.trim() || "",
      };
    }

    if (role === "customer" && customerDetails && typeof customerDetails === "object") {
      userData.customerDetails = {
        contact: customerDetails.contact?.trim() || "",
        address: customerDetails.address?.trim() || "",
      };
    }

    const user = new User(userData);
    await user.save();

    res.status(201).json({
      message:
        role === "admin"
          ? "Admin registration successful."
          : "Registration successful. Awaiting admin approval.",
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        message: `This account is registered as "${user.role}", not "${role}".`,
      });
    }

    // Block login if not approved (except admin)
    if (user.role !== "admin" && !user.approved) {
      return res.status(403).json({ message: "Account pending admin approval" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        approved: user.approved,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
