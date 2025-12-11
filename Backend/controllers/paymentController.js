import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_API_KEY;
  const keySecret = process.env.RAZORPAY_SECRET_KEY;
  if (!keyId || !keySecret) {
    throw new Error("Missing RAZORPAY_API_KEY or RAZORPAY_SECRET_KEY environment variables");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

export const createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || typeof amount !== "number") {
      return res.status(400).json({ message: "Valid amount (in paise) is required" });
    }

    const instance = getRazorpay();
    const order = await instance.orders.create({
      amount,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_API_KEY,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ message: err?.message || "Failed to create order" });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;
    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ success: false, message: "Invalid verification payload" });
    }

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET_KEY)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (expected !== signature) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error("Verify payment error:", err);
    return res.status(500).json({ success: false, message: "Verification failed" });
  }
};

export const paymentStatus = (req, res) => {
  const keyId = process.env.RAZORPAY_API_KEY;
  const keySecret = process.env.RAZORPAY_SECRET_KEY;
  return res.json({
    configured: Boolean(keyId && keySecret),
    keyId: keyId ? `${keyId.slice(0, 6)}...` : null,
  });
};