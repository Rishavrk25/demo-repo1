import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();  
const DB_URL = process.env.DB_URL;
const DB_NAME = process.env.DB_NAME;

// Validate environment variables
if (!DB_URL) {
  console.error("❌ ERROR: DB_URL is not defined in environment variables");
  process.exit(1);
}

if (!DB_NAME) {
  console.error("❌ ERROR: DB_NAME is not defined in environment variables");
  process.exit(1);
}

console.log("🔄 Attempting to connect to database...");
console.log(`Database Name: ${DB_NAME}`);

mongoose
  .connect(DB_URL, {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  })
  .then(() => {
    console.log("✅ Database connected successfully");
    console.log(`Connected to: ${mongoose.connection.host}`);
  })
  .catch((err) => {
    console.error("❌ Database connection failed:");
    console.error(err.message);
    console.error("Full error:", err);
    process.exit(1);
  });

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.warn("⚠️  Database disconnected");
});

mongoose.connection.on('error', (err) => {
  console.error("❌ Database error:", err);
});

