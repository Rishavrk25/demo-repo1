import express from "express";
import cors from "cors";
import authRouter from "./routes/authRouter.js";
import productsRouter from "./routes/productsRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
import wishlistRouter from "./routes/wishlistRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import addressRouter from "./routes/addressRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import uploadRouter from "./routes/uploadRoutes.js";
import contactRouter from "./routes/contactRoutes.js";
import productRouter from "./routes/productRoutes.js";
import "./models/dbConnection.js";
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
const app = express();

app.use(cors());
app.use(express.json());


dotenv.config({ path: 'backend/config/config.env' });

export const instance = new Razorpay({
  key_id: process.env.RAZORPAY_API_KEY,
  key_secret: process.env.RAZORPAY_SECRET_KEY,
});
dotenv.config();


app.use(express.json());
app.use(
  cors({
    origin: "https://priyankas-collection-frontend.onrender.com",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

// Auth routes
app.use("/auth", authRouter);

// API routes
app.use("/products", productsRouter);
app.use("/cart", cartRouter);
app.use("/wishlist", wishlistRouter);
app.use("/orders", orderRouter);
app.use("/addresses", addressRouter);
app.use("/admin", adminRouter);
app.use("/upload", uploadRouter);
app.use("/contact", contactRouter);
app.use("/api", productRouter); // Payment routes

// User data endpoint
app.get("/users/data", async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: "Missing email" });

  try {
    // TODO: Query database for user data
    // For now, return empty arrays
    return res.json({
      savedAddresses: [],
      wishlist: [],
      orderHistory: [],
    });
  } catch (error) {
    console.error("Error fetching user data:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
