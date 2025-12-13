import axios from "axios";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import UserModel from "../models/userModel.js";
import { oauth2Client } from "../utils/googleConfig.js";
import { generateInitialsAvatarUrl } from "../utils/avatarGenerator.js";

dotenv.config();
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, JWT_SECRET, JWT_TIMEOUT } =
  process.env;

const isAdminEmail = (email) => {
  const list = process.env.ADMIN_EMAILS || "";
  return list.split(",").map((e) => e.trim().toLowerCase()).includes(email.toLowerCase());
};

// Sign up with email and password
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate avatar with initials
    const picture = generateInitialsAvatarUrl(name);

    // Create new user
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      picture,
      authProvider: "local",
      role: isAdminEmail(email) ? "admin" : "user",
    });

    // Generate JWT token
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_TIMEOUT || "7d",
    });

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        authProvider: user.authProvider,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res
      .status(500)
      .json({ message: "Signup failed", error: error?.message || "Unknown" });
  }
};

// Login with email and password
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user by email
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Check if user has local auth
    if (user.authProvider !== "local" || !user.password) {
      return res.status(401).json({
        message: `This account is registered with ${user.authProvider}. Please use that provider to login.`,
      });
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_TIMEOUT || "7d",
    });

    return res.status(200).json({
      message: "User logged in successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        authProvider: user.authProvider,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res
      .status(500)
      .json({ message: "Login failed", error: error?.message || "Unknown" });
  }
};

// Google login
export const googleLogin = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ message: "Authorization code missing" });
    }
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      return res
        .status(500)
        .json({ message: "Invalid server OAuth configuration" });
    }

    const params = new URLSearchParams();
    params.append("code", code);
    params.append("client_id", GOOGLE_CLIENT_ID);
    params.append("client_secret", GOOGLE_CLIENT_SECRET);
    params.append("redirect_uri", "postmessage");
    params.append("grant_type", "authorization_code");

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      params,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const accessToken = tokenRes.data.access_token;
    oauth2Client.setCredentials(tokenRes.data);

    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v2/userinfo?alt=json&access_token=${accessToken}`
    );

    const { name, email, picture } = userRes.data;

    let user = await UserModel.findOne({ email });

    if (!user) {
      // Create new user with Google auth
      user = await UserModel.create({
        name,
        email,
        googleId: userRes.data.id,
        picture,
        authProvider: "google",
        role: isAdminEmail(email) ? "admin" : "user",
      });
    } else if (user.authProvider === "local") {
      // Link Google to existing local account
      user = await UserModel.findByIdAndUpdate(
        user._id,
        { googleId: userRes.data.id, picture, authProvider: "google" },
        { new: true }
      );
    } else {
      // Update picture if needed
      user = await UserModel.findByIdAndUpdate(
        user._id,
        { picture },
        { new: true }
      );
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_TIMEOUT || "7d",
    });

    return res.status(200).json({
      message: "User logged in successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        authProvider: user.authProvider,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Google login error:", error);
    return res.status(500).json({
      message: "Google login failed",
      error: error?.message || "Unknown",
    });
  }
};

// Get user by token (verify token)
export const getUser = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        authProvider: user.authProvider,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return res.status(401).json({ message: "Invalid token" });
  }
};
