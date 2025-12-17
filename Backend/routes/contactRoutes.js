import express from "express";
import { 
  submitContactMessage, 
  getAllContactMessages, 
  updateMessageStatus, 
  deleteContactMessage 
} from "../controllers/contactController.js";
import jwt from "jsonwebtoken";
import AdminModel from "../models/adminModel.js";
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Check both standard admin role in User and AdminModel
    if(decoded.role === 'admin') {
        req.user = decoded;
        next();
        return;
    }
    const adminDoc = await AdminModel.findById(decoded.id);
    if (adminDoc) {
        req.user = decoded;
        next();
        return;
    }
    return res.status(403).json({ message: "Admin access required" });
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// Optional auth middleware - attaches user if token exists but doesn't require it
const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Token invalid, but we continue anyway since auth is optional
    }
  }
  next();
};

// Public route - anyone can submit a contact message
router.post("/submit", optionalAuth, submitContactMessage);

// Admin routes - require admin authentication
router.get("/all", isAdmin, getAllContactMessages);
router.patch("/:id/status", isAdmin, updateMessageStatus);
router.delete("/:id", isAdmin, deleteContactMessage);

export default router;
