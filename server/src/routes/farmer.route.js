import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import upload, { saveUploadedImage } from "../middleware/upload.js";
import User from "../models/User.js";

const router = express.Router();

router.use(verifyToken, requireRole("farmer"));

// Get farmer profile
router.get("/me", async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Farmer not found" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

// Update profile details (whitelisted fields only)
router.put("/me", async (req, res) => {
  try {
    const { name, email, farmerDetails } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = String(name).trim();
    if (email !== undefined) updates.email = String(email).trim().toLowerCase();
    if (farmerDetails && typeof farmerDetails === "object") {
      updates.farmerDetails = {
        ...(req.user.farmerDetails || {}),
        ...(farmerDetails.location !== undefined && {
          location: String(farmerDetails.location).trim(),
        }),
        ...(farmerDetails.contact !== undefined && {
          contact: String(farmerDetails.contact).trim(),
        }),
      };
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: "Error updating profile" });
  }
});

// Upload / Update profile picture
router.put("/me/profile-picture", upload.single("profileImage"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const imageUrl = await saveUploadedImage(req.file, "agrizone/profiles");
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: imageUrl },
      { new: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    console.error("Upload profile picture error:", err);
    res.status(500).json({ message: "Error uploading profile picture" });
  }
});

// Remove profile picture
router.delete("/me/profile-picture", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { profileImage: "" } },
      { new: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: "Error removing profile picture" });
  }
});

export default router;
