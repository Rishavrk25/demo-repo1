import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    cartItemId: { type: String, index: true },
    productId: { type: String },
    name: String,
    price: Number,
    quantity: { type: Number, default: 1 },
    selectedSize: String,
    selectedColor: String,
    image: String,
    customNote: String,
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, unique: true },
    email: { type: String, index: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

const CartModel = mongoose.model("Cart", cartSchema, "mycart");
export default CartModel;