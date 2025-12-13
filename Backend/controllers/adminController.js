import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import OrderModel from "../models/orderModel.js";
import AddressModel from "../models/addressModel.js";
import WishlistModel from "../models/wishlistModel.js";
import AdminModel from "../models/adminModel.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const getAuthAdmin = async (req) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);
    if (user && user.role === "admin") return user;
    const adminDoc = await AdminModel.findById(decoded.id);
    if (adminDoc) return adminDoc;
    return null;
  } catch {
    return null;
  }
};

export const getOverview = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    
    // Import ProductModel at the top if not already imported
    const ProductModel = (await import("../models/productModel.js")).default;
    
    const usersCount = await UserModel.countDocuments();
    const ordersCount = await OrderModel.countDocuments();
    const addressesCount = await AddressModel.countDocuments();
    const wishlistsCount = await WishlistModel.countDocuments();
    const productsCount = await ProductModel.countDocuments();
    
    return res.json({
      usersCount,
      ordersCount,
      addressesCount,
      wishlistsCount,
      productsCount,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch overview" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const users = await UserModel.find().sort({ createdAt: -1 });
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch users" });
  }
};

export const getOrders = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const orders = await OrderModel.find().sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const { status } = req.body;
    if (!["created", "in-progress", "dispatched", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const updated = await OrderModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Order not found" });
    return res.json({ order: updated });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update order status" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const updated = await UserModel.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "User not found" });
    return res.json({
      user: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        picture: updated.picture,
        authProvider: updated.authProvider,
        role: updated.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update role" });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const adminDoc = await AdminModel.findOne({ email });
    if (!adminDoc) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }
    let isValid = false;
    try {
      if (adminDoc.password?.startsWith("$2")) {
        isValid = await bcrypt.compare(password, adminDoc.password);
      } else {
        isValid = password === adminDoc.password;
      }
    } catch {
      isValid = password === adminDoc.password;
    }
    if (!isValid) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }
    const token = jwt.sign({ id: adminDoc._id, email: adminDoc.email, role: "admin" }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_TIMEOUT || "7d",
    });
    return res.status(200).json({
      message: "Admin logged in successfully",
      token,
      user: {
        id: adminDoc._id,
        name: "Administrator",
        email: adminDoc.email,
        picture: null,
        authProvider: "admin",
        role: "admin",
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Admin login failed" });
  }
};

export const getAddresses = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const addresses = await AddressModel.find().sort({ isDefault: -1, createdAt: -1 });
    return res.json({ addresses });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch addresses" });
  }
};

export const adminDeleteAddress = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const address = await AddressModel.findByIdAndDelete(id);
    if (!address) return res.status(404).json({ message: "Address not found" });
    if (address.isDefault) {
      const newest = await AddressModel.findOne({ userId: address.userId }).sort({ createdAt: -1 });
      if (newest) {
        newest.isDefault = true;
        await newest.save();
      }
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete address" });
  }
};

export const adminSetDefaultAddress = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const address = await AddressModel.findById(id);
    if (!address) return res.status(404).json({ message: "Address not found" });
    await AddressModel.updateMany({ userId: address.userId }, { $set: { isDefault: false } });
    address.isDefault = true;
    await address.save();
    return res.json({ address });
  } catch (err) {
    return res.status(500).json({ message: "Failed to set default address" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const admin = await getAuthAdmin(req);
    if (!admin) return res.status(401).json({ message: "Unauthorized" });
    
    const { id } = req.params;
    const user = await UserModel.findById(id);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Delete user and all associated data
    await Promise.all([
      UserModel.findByIdAndDelete(id),
      OrderModel.deleteMany({ userId: id }),
      AddressModel.deleteMany({ userId: id }),
      WishlistModel.deleteMany({ userId: id })
    ]);
    
    return res.json({ 
      success: true,
      message: "User and associated data deleted successfully" 
    });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({ message: "Failed to delete user" });
  }
};
