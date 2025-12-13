import { Router } from "express";
import { getMyCart, addToCart, removeFromCart, updateQuantity } from "../controllers/cartController.js";

const router = Router();
router.get("/my", getMyCart);
router.post("/add", addToCart);
router.post("/remove", removeFromCart);
router.post("/update-qty", updateQuantity);

export default router;

