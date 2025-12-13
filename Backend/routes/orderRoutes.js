import { Router } from "express";
import { createOrder, getMyOrders, cancelOrder } from "../controllers/ordersController.js";

const router = Router();
router.post("/", createOrder);
router.get("/my", getMyOrders);
router.post("/cancel", cancelOrder);

export default router;
