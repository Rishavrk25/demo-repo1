import { Router } from "express";
import { createOrder, verifyPayment, paymentStatus } from "../controllers/paymentController.js";

const router = Router();

router.post("/create-order", createOrder);
router.post("/verify", verifyPayment);
router.get("/status", paymentStatus);

export default router;