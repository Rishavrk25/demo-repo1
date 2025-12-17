import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import CartModel from "../models/cartModel.js";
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

export const getMyCart = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    let cart = await CartModel.findOne({ userId: user._id });
    if (!cart) {
      cart = await CartModel.create({ userId: user._id, email: user.email, items: [] });
    }
    return res.json({ cart });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch cart" });
  }
};

export const addToCart = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { item } = req.body || {};
    if (!item || !item.name || !item.price) {
      return res.status(400).json({ message: "Invalid item payload" });
    }
    const cartItemId =
      item.cartItemId ||
      `${item.productId || item.name}-${item.selectedColor || "default"}-${item.selectedSize || "default"}`;
    let cart = await CartModel.findOne({ userId: user._id });
    if (!cart) {
      cart = await CartModel.create({ userId: user._id, email: user.email, items: [] });
    }
    const idx = cart.items.findIndex((it) => it.cartItemId === cartItemId);
    if (idx >= 0) {
      return res.json({ cart });
    } else {
      cart.items.push({
        cartItemId,
        productId: item.productId || null,
        name: item.name,
        price: item.price,
        quantity: item.quantity || 1,
        selectedSize: item.selectedSize || null,
        selectedColor: item.selectedColor || null,
        image: item.image || null,
        customNote: item.customNote || null,
      });
      await cart.save();
      return res.json({ cart });
    }
  } catch (err) {
    return res.status(500).json({ message: "Failed to add to cart" });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { cartItemId } = req.body || {};
    if (!cartItemId) return res.status(400).json({ message: "Missing cartItemId" });
    const cart = await CartModel.findOneAndUpdate(
      { userId: user._id },
      { $pull: { items: { cartItemId } } },
      { new: true }
    );
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    return res.json({ cart });
  } catch (err) {
    return res.status(500).json({ message: "Failed to remove from cart" });
  }
};

export const updateQuantity = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { cartItemId, delta } = req.body || {};
    if (!cartItemId || typeof delta !== "number") {
      return res.status(400).json({ message: "Invalid payload" });
    }
    const cart = await CartModel.findOne({ userId: user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    const idx = cart.items.findIndex((it) => it.cartItemId === cartItemId);
    if (idx < 0) return res.status(404).json({ message: "Item not found" });
    cart.items[idx].quantity = Math.max(1, (cart.items[idx].quantity || 1) + delta);
    await cart.save();
    return res.json({ cart });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update quantity" });
  }
};

export const clearCart = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const cart = await CartModel.findOneAndUpdate(
      { userId: user._id },
      { $set: { items: [] } },
      { new: true }
    );
    if (!cart) {
      // Create empty cart if it doesn't exist
      const newCart = await CartModel.create({ userId: user._id, email: user.email, items: [] });
      return res.json({ cart: newCart, message: "Cart cleared" });
    }
    return res.json({ cart, message: "Cart cleared" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to clear cart" });
  }
};
