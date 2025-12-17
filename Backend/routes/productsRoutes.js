import express from "express";
import { addProduct, listProducts, deleteProduct, getProductById } from "../controllers/productsController.js";
import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import AdminModel from "../models/adminModel.js";
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

// Middleware to check if admin
const isAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Check both standard admin role in User and AdminModel
    if(decoded.role === 'admin') {
        next();
        return;
    }
    const adminDoc = await AdminModel.findById(decoded.id);
    if (adminDoc) {
        next();
        return;
    }
    return res.status(403).json({ message: "Admin access required" });
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

router.post("/add", isAdmin, addProduct);
router.get("/list", listProducts); // Publicly accessible for shop
router.get("/:id", getProductById);
router.delete("/remove/:id", isAdmin, deleteProduct);

export default router;
