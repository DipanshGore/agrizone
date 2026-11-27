import express from "express";
import mongoose from "mongoose";
import Crop from "../models/Crop.js";
import upload, { saveUploadedImage } from "../middleware/upload.js";
import { verifyToken } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

const pickCropFields = (body) => {
  const data = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.category !== undefined) data.category = String(body.category).trim();
  if (body.quantity !== undefined && body.quantity !== "") data.quantity = Number(body.quantity);
  if (body.price !== undefined && body.price !== "") data.price = Number(body.price);
  if (body.description !== undefined) data.description = String(body.description).trim();
  return data;
};

const findCropWithOwnership = async (req, res, { allowAdmin = false } = {}) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: "Invalid crop ID" });
    return null;
  }

  const crop = await Crop.findById(req.params.id);
  if (!crop) {
    res.status(404).json({ message: "Crop not found" });
    return null;
  }

  const isOwner = crop.farmer?.toString() === req.user._id.toString();
  const isAdmin = allowAdmin && req.user.role === "admin";
  if (!isOwner && !isAdmin) {
    res.status(403).json({ message: "Forbidden: you do not own this crop" });
    return null;
  }

  return crop;
};

// Get all crops (public store listing)
router.get("/", async (req, res) => {
  try {
    const crops = await Crop.find().populate("farmer", "name farmerDetails.location");
    res.json(crops);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get logged-in farmer's own crops
router.get("/my", verifyToken, requireRole("farmer"), async (req, res) => {
  try {
    const crops = await Crop.find({ farmer: req.user._id });
    res.json(crops);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Add new crop (only logged-in farmer)
router.post("/", verifyToken, requireRole("farmer"), upload.single("cropImage"), async (req, res) => {
  try {
    const fields = pickCropFields(req.body);
    if (!fields.name || Number.isNaN(fields.quantity) || Number.isNaN(fields.price)) {
      return res.status(400).json({ message: "Name, quantity, and price are required" });
    }

    const cropImage = req.file
      ? await saveUploadedImage(req.file, "agrizone/crops")
      : "";

    const newCrop = new Crop({
      ...fields,
      farmer: req.user._id,
      cropImage,
    });

    await newCrop.save();
    res.status(201).json(newCrop);
  } catch (err) {
    console.error("Add crop error:", err);
    res.status(500).json({ message: "Error adding crop" });
  }
});

// Update crop (owner farmer only)
router.put("/:id", verifyToken, requireRole("farmer"), upload.single("cropImage"), async (req, res) => {
  try {
    const crop = await findCropWithOwnership(req, res);
    if (!crop) return;

    const updateData = pickCropFields(req.body);
    if (req.file) {
      updateData.cropImage = await saveUploadedImage(req.file, "agrizone/crops");
    }

    const updatedCrop = await Crop.findByIdAndUpdate(
      crop._id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    res.json(updatedCrop);
  } catch (err) {
    console.error("Update crop error:", err);
    res.status(500).json({ message: "Error updating crop" });
  }
});

// Delete crop (owner farmer or admin)
router.delete("/:id", verifyToken, requireRole("farmer", "admin"), async (req, res) => {
  try {
    const crop = await findCropWithOwnership(req, res, { allowAdmin: true });
    if (!crop) return;

    await crop.deleteOne();
    res.json({ message: "Crop deleted" });
  } catch (err) {
    console.error("Delete crop error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
