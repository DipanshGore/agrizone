import express from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import Crop from "../models/Crop.js";
import Order from "../models/Order.js";
import { verifyAdmin, verifyToken } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

const ALLOWED_ITEM_STATUSES = ["confirmed", "packed", "shipped", "delivered", "cancelled"];

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const generateOrderNumber = () =>
  `AGZ-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

const recomputeOrderStatus = (items) => {
  const activeItems = items.filter((item) => item.status !== "cancelled");
  if (activeItems.length === 0) return "cancelled";
  if (activeItems.every((item) => item.status === "delivered")) return "completed";
  if (items.some((item) => item.status !== "pending")) return "processing";
  return "placed";
};

const validateOrderRequest = (body) => {
  const { items, shippingAddress } = body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Order must include at least one crop" };
  }

  const name = shippingAddress?.name?.trim();
  const contact = shippingAddress?.contact?.trim();
  const address = shippingAddress?.address?.trim();
  if (!name || !contact || !address) {
    return { error: "Complete delivery name, contact, and address are required" };
  }

  for (const rawItem of items) {
    const quantityKg = Number(rawItem?.quantityKg);
    if (!mongoose.isValidObjectId(rawItem?.cropId) || !Number.isFinite(quantityKg) || quantityKg < 1) {
      return { error: "Invalid crop or quantity in basket" };
    }
  }

  return {
    items,
    cleanShipping: { name, contact, address },
  };
};

const previewServerTotals = async (items) => {
  let subtotal = 0;

  for (const rawItem of items) {
    const quantityKg = Number(rawItem.quantityKg);
    const crop = await Crop.findById(rawItem.cropId).select("name price quantity");
    if (!crop) {
      return { error: "One of the selected crops is no longer available" };
    }
    if (Number(crop.quantity) < quantityKg) {
      return { error: `Only ${crop.quantity} kg of "${crop.name}" left in stock` };
    }
    subtotal += Number(crop.price) * quantityKg;
  }

  const deliveryFee = subtotal >= 500 ? 0 : 40;
  return {
    subtotal,
    deliveryFee,
    totalAmount: subtotal + deliveryFee,
  };
};

const rollbackStock = async (deducted) => {
  await Promise.all(
    deducted.map((entry) =>
      Crop.findByIdAndUpdate(entry.cropId, { $inc: { quantity: entry.quantityKg } })
    )
  );
};

const deductAndBuildOrderItems = async (items) => {
  const deducted = [];
  const orderItems = [];
  let subtotal = 0;

  try {
    for (const rawItem of items) {
      const cropId = rawItem.cropId;
      const quantityKg = Number(rawItem.quantityKg);

      const updatedCrop = await Crop.findOneAndUpdate(
        { _id: cropId, quantity: { $gte: quantityKg } },
        { $inc: { quantity: -quantityKg } },
        { new: true }
      );

      if (!updatedCrop) {
        await rollbackStock(deducted);
        const existing = await Crop.findById(cropId).select("name quantity");
        const error = existing
          ? `Only ${existing.quantity} kg of "${existing.name}" left in stock`
          : "One of the selected crops is no longer available";
        return { error };
      }

      deducted.push({ cropId: updatedCrop._id, quantityKg });
      const itemSubtotal = Number(updatedCrop.price) * quantityKg;
      subtotal += itemSubtotal;

      orderItems.push({
        crop: updatedCrop._id,
        farmer: updatedCrop.farmer,
        name: updatedCrop.name,
        cropImage: updatedCrop.cropImage || "",
        pricePerKg: Number(updatedCrop.price),
        quantityKg,
        subtotal: itemSubtotal,
        status: "pending",
      });
    }

    const deliveryFee = subtotal >= 500 ? 0 : 40;
    return {
      deducted,
      orderItems,
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
    };
  } catch (err) {
    await rollbackStock(deducted);
    throw err;
  }
};

// Public payment configuration status (never exposes secrets)
router.get("/payment-config", (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  res.json({
    razorpayEnabled: Boolean(keyId && keySecret),
    keyId: keyId && keySecret ? keyId : "",
  });
});

// Step 1: Create a real Razorpay order before opening checkout modal
router.post(
  "/razorpay/create-order",
  verifyToken,
  requireRole("customer"),
  async (req, res) => {
    try {
      const razorpay = getRazorpayClient();
      if (!razorpay) {
        return res.status(503).json({
          message:
            "Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env.",
        });
      }

      const validated = validateOrderRequest(req.body);
      if (validated.error) {
        return res.status(400).json({ message: validated.error });
      }

      const totals = await previewServerTotals(validated.items);
      if (totals.error) {
        return res.status(400).json({ message: totals.error });
      }

      const amountInPaise = Math.round(totals.totalAmount * 100);
      const rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: generateOrderNumber(),
        notes: {
          customerId: req.user._id.toString(),
          customerEmail: req.user.email,
        },
      });

      res.json({
        razorpayOrderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID.trim(),
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        totalAmount: totals.totalAmount,
      });
    } catch (err) {
      console.error("Razorpay create-order error:", err);
      res.status(500).json({
        message: err?.error?.description || "Failed to initialize Razorpay payment",
      });
    }
  }
);

// Step 2: Verify Razorpay HMAC signature, deduct stock, and persist paid order
router.post(
  "/razorpay/verify",
  verifyToken,
  requireRole("customer"),
  async (req, res) => {
    let deducted = [];
    try {
      const razorpay = getRazorpayClient();
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!razorpay || !keySecret) {
        return res.status(503).json({ message: "Razorpay is not configured on the server" });
      }

      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = req.body || {};

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: "Missing Razorpay payment verification fields" });
      }

      // Constant-time HMAC-SHA256 verification
      const expectedHex = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expectedHex, "utf8");
      const receivedBuf = Buffer.from(String(razorpay_signature), "utf8");

      if (
        expectedBuf.length !== receivedBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, receivedBuf)
      ) {
        return res.status(400).json({ message: "Payment verification failed: invalid signature" });
      }

      // Idempotency check in case verify is retried
      const existingOrder = await Order.findOne({
        customer: req.user._id,
        "paymentDetails.razorpayOrderId": razorpay_order_id,
      }).populate("items.farmer", "name farmerDetails.location");
      if (existingOrder) {
        return res.json(existingOrder);
      }

      const validated = validateOrderRequest(req.body);
      if (validated.error) {
        return res.status(400).json({ message: validated.error });
      }

      const rzpOrder = await razorpay.orders.fetch(razorpay_order_id);
      const result = await deductAndBuildOrderItems(validated.items);
      if (result.error) {
        return res.status(400).json({ message: result.error });
      }
      deducted = result.deducted;

      const expectedPaise = Math.round(result.totalAmount * 100);
      if (!rzpOrder || Number(rzpOrder.amount) !== expectedPaise) {
        await rollbackStock(deducted);
        return res.status(400).json({
          message: "Payment amount mismatch with current crop pricing",
        });
      }

      const order = await Order.create({
        orderNumber: rzpOrder.receipt || generateOrderNumber(),
        customer: req.user._id,
        items: result.orderItems,
        shippingAddress: validated.cleanShipping,
        paymentMethod: "razorpay",
        paymentStatus: "paid",
        paymentDetails: {
          transactionId: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        },
        subtotal: result.subtotal,
        deliveryFee: result.deliveryFee,
        totalAmount: result.totalAmount,
        status: "placed",
      });

      const populated = await Order.findById(order._id).populate(
        "items.farmer",
        "name farmerDetails.location"
      );
      res.status(201).json(populated);
    } catch (err) {
      if (deducted.length > 0) await rollbackStock(deducted);
      console.error("Razorpay verify error:", err);
      res.status(500).json({ message: "Failed to verify Razorpay payment" });
    }
  }
);

// Cash on Delivery order placement (customer only)
router.post("/", verifyToken, requireRole("customer"), async (req, res) => {
  let deducted = [];
  try {
    if (req.body?.paymentMethod !== "cod") {
      return res.status(400).json({
        message: "Use Razorpay checkout for online payments or select Cash on Delivery",
      });
    }

    const validated = validateOrderRequest(req.body);
    if (validated.error) {
      return res.status(400).json({ message: validated.error });
    }

    const result = await deductAndBuildOrderItems(validated.items);
    if (result.error) {
      return res.status(400).json({ message: result.error });
    }
    deducted = result.deducted;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: req.user._id,
      items: result.orderItems,
      shippingAddress: validated.cleanShipping,
      paymentMethod: "cod",
      paymentStatus: "pending",
      paymentDetails: { transactionId: "" },
      subtotal: result.subtotal,
      deliveryFee: result.deliveryFee,
      totalAmount: result.totalAmount,
      status: "placed",
    });

    const populated = await Order.findById(order._id).populate(
      "items.farmer",
      "name farmerDetails.location"
    );
    res.status(201).json(populated);
  } catch (err) {
    if (deducted.length > 0) await rollbackStock(deducted);
    console.error("Create COD order error:", err);
    res.status(500).json({ message: "Failed to place order" });
  }
});

// Get logged-in customer's orders
router.get("/my", verifyToken, requireRole("customer"), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate("items.farmer", "name farmerDetails.location");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

// Cancel a pending order (customer only)
router.patch("/:id/cancel", verifyToken, requireRole("customer"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "cancelled") {
      return res.status(400).json({ message: "Order is already cancelled" });
    }

    const hasStarted = order.items.some(
      (item) => !["pending", "cancelled"].includes(item.status)
    );
    if (hasStarted) {
      return res.status(400).json({
        message: "Cannot cancel because a farmer has already confirmed or shipped an item",
      });
    }

    for (const item of order.items) {
      if (item.status === "pending") {
        await Crop.findByIdAndUpdate(item.crop, { $inc: { quantity: item.quantityKg } });
        item.status = "cancelled";
      }
    }

    order.status = "cancelled";
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }
    await order.save();

    const populated = await Order.findById(order._id).populate(
      "items.farmer",
      "name farmerDetails.location"
    );
    res.json(populated);
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Failed to cancel order" });
  }
});

// Get incoming orders for logged-in farmer
router.get("/farmer", verifyToken, requireRole("farmer"), async (req, res) => {
  try {
    const orders = await Order.find({ "items.farmer": req.user._id })
      .sort({ createdAt: -1 })
      .populate("customer", "name email");

    const farmerId = req.user._id.toString();
    const scoped = orders.map((order) => {
      const farmerItems = order.items.filter(
        (item) => item.farmer?.toString() === farmerId
      );
      const farmerTotal = farmerItems.reduce((sum, item) => sum + item.subtotal, 0);
      return {
        _id: order._id,
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        customer: order.customer,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
        items: farmerItems,
        farmerTotal,
      };
    });

    res.json(scoped);
  } catch (err) {
    console.error("Farmer orders error:", err);
    res.status(500).json({ message: "Failed to fetch farmer orders" });
  }
});

// Update item status inside an order (farmer owner only)
router.patch(
  "/:orderId/items/:itemId/status",
  verifyToken,
  requireRole("farmer"),
  async (req, res) => {
    try {
      const { orderId, itemId } = req.params;
      const { status } = req.body;

      if (!mongoose.isValidObjectId(orderId) || !mongoose.isValidObjectId(itemId)) {
        return res.status(400).json({ message: "Invalid order or item ID" });
      }

      if (!ALLOWED_ITEM_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid item status" });
      }

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      const item = order.items.id(itemId);
      if (!item) {
        return res.status(404).json({ message: "Order item not found" });
      }

      if (item.farmer?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Forbidden: not your crop item" });
      }

      if (item.status === "cancelled" && status !== "cancelled") {
        return res.status(400).json({ message: "Cannot reactivate a cancelled item" });
      }

      if (status === "cancelled" && item.status !== "cancelled") {
        await Crop.findByIdAndUpdate(item.crop, { $inc: { quantity: item.quantityKg } });
      }

      item.status = status;
      order.status = recomputeOrderStatus(order.items);

      if (order.status === "cancelled" && order.paymentStatus === "paid") {
        order.paymentStatus = "refunded";
      } else if (order.status === "completed" && order.paymentMethod === "cod") {
        order.paymentStatus = "paid";
      }

      await order.save();
      res.json({ message: "Order item status updated", item, orderStatus: order.status });
    } catch (err) {
      console.error("Update order item status error:", err);
      res.status(500).json({ message: "Failed to update order status" });
    }
  }
);

// Get all orders (admin only)
router.get("/admin", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("customer", "name email")
      .populate("items.farmer", "name");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch platform orders" });
  }
});

export default router;

