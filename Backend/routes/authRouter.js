import express from "express";
import {
  signup,
  login,
  googleLogin,
  getUser,
} from "../controllers/authController.js";

const router = express.Router();

// Local authentication
router.post("/signup", signup);
router.post("/login", login);

// Google authentication
router.post("/google", googleLogin);

// Get user profile
router.get("/user", getUser);

export default router;
