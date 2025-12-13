import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "products" },
    name: String,
    price: Number,
    quantity: Number,
    selectedSize: String,
    selectedColor: String,
    image: String,
    customNote: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    email: { type: String, index: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    deliveryAddress: {
      name: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      postalCode: String,
      country: { type: String, default: "IN" },
    },
    customNote: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    status: { type: String, enum: ["created", "in-progress", "dispatched", "completed"], default: "created" },
  },
  { timestamps: true }
);

const OrderModel = mongoose.model("orders", orderSchema,"orders");
export default OrderModel;
