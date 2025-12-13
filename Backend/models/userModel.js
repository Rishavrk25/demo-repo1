import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, default: null },
  googleId: { type: String, default: null },
  picture: { type: String, default: null },
  authProvider: { type: String, enum: ["local", "google"], default: "local" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  createdAt: { type: Date, default: Date.now },
});

const UserModel = mongoose.model("users", userSchema);

export default UserModel;
