import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import OrderModel from "../models/orderModel.js";
import ProductModel from "../models/productModel.js";
import dotenv from "dotenv";
dotenv.config();

const getAuthUser = async (req) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);
    return user;
  } catch {
    return null;
  }
};

export const createOrder = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const { items, totalAmount, currency, razorpayOrderId, razorpayPaymentId, razorpaySignature, status, deliveryAddress, customNote } = req.body;
    if (!Array.isArray(items) || !items.length || !totalAmount) {
      return res.status(400).json({ message: "Invalid order payload" });
    }

    // Validate stock availability for all items
    for (const item of items) {
      const product = await ProductModel.findById(item.productId);
      
      if (!product) {
        return res.status(404).json({ 
          message: `Product "${item.name || item.productId}" not found` 
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}` 
        });
      }
    }

    console.log("Creating order with data:", { userId: user._id, email: user.email, items, totalAmount });

    // Create the order
    const order = await OrderModel.create({
      userId: user._id,
      email: user.email,
      items,
      totalAmount,
      currency: currency || "INR",
      deliveryAddress: deliveryAddress || undefined,
      customNote: customNote || undefined,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: status || "created",
    });

    // Decrease stock for each item after successful order creation
    for (const item of items) {
      await ProductModel.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
    }

    console.log("Order created successfully and stock updated:", order);
    return res.status(201).json({ order });
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ message: err?.message || "Failed to create order" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const orders = await OrderModel.find({ userId: user._id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: "Missing orderId" });
    const order = await OrderModel.findOne({ _id: orderId, userId: user._id });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status === "cancelled") {
      return res.json({ order });
    }
    order.status = "cancelled";
    await order.save();
    return res.json({ order });
  } catch (err) {
    return res.status(500).json({ message: "Failed to cancel order" });
  }
};
