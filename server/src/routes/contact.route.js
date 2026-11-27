import express from "express";
import ContactMessage from "../models/ContactMessage.js";

const router = express.Router();

// Submit a contact inquiry
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }

    const saved = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || "",
      message: message.trim(),
    });

    res.status(201).json({
      message: "Thank you for contacting us! Your message has been received.",
      id: saved._id,
    });
  } catch (err) {
    console.error("Contact form error:", err);
    res.status(500).json({ message: "Failed to submit message" });
  }
});

export default router;
