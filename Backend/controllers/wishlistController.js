import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import WishlistModel from "../models/wishlistModel.js";
import dotenv from 'dotenv';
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

export const getMyWishlist = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const wl = await WishlistModel.findOne({ userId: user._id });
    return res.json({ wishlist: wl?.items || [] });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch wishlist" });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const item = req.body?.item;
    if (!item || !item.name) {
      return res.status(400).json({ message: "Invalid item" });
    }
    let wl = await WishlistModel.findOne({ userId: user._id });
    if (!wl) {
      wl = await WishlistModel.create({ userId: user._id, email: user.email, items: [item] });
    } else {
      const exists = wl.items.find(
        (it) =>
          (item.productId &&
            it.productId &&
            String(it.productId) === String(item.productId)) ||
          it.name === item.name
      );
      if (!exists) {
        wl.items.push(item);
        await wl.save();
      }
    }
    return res.status(201).json({ wishlist: wl.items });
  } catch (err) {
    return res.status(500).json({ message: "Failed to add to wishlist" });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { productId, name } = req.body;
    let wl = await WishlistModel.findOne({ userId: user._id });
    if (!wl) return res.status(404).json({ message: "Wishlist not found" });
    wl.items = wl.items.filter(
      (it) =>
        String(it.productId || "") !== String(productId) &&
        it.name !== name
    );
    await wl.save();
    return res.json({ wishlist: wl.items });
  } catch (err) {
    return res.status(500).json({ message: "Failed to remove from wishlist" });
  }
};
