import { instance } from "../server.js";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();  

export const processPayment = async (req, res) => {
  const options = {
    amount: Number(req.body.amount) * 100,
    currency: "INR",
  };
  const order = await instance.orders.create(options);

  res.status(200).json({
    success: true,
    order,
  });
};

export const getKey = async (req, res) => {
  res.status(200).json({
    key: process.env.RAZORPAY_API_KEY,
  });
};

export const paymentVerification = async (req, res) => {
  // Implement payment verification logic here
  const {razorpay_payment_id, razorpay_order_id, razorpay_signature} = req.body;
  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET_KEY).update(body.toString()).digest('hex');

  const isAuthentic = expectedSignature === razorpay_signature;
  if(isAuthentic){
    return res.redirect(`${process.env.FRONTEND_URL}/paymentsuccess?reference=${razorpay_payment_id}`);
  }
  else{
    return res.status(400).json({ success: false, message: "Payment verification failed" });
  }
};