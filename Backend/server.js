import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import authRouter from "./routes/authRouter.js";
import "./models/dbConnection.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

// Auth routes
app.use("/auth", authRouter);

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
