import { Router } from "express";
import { getMyWishlist, addToWishlist, removeFromWishlist } from "../controllers/wishlistController.js";

const router = Router();
router.get("/my", getMyWishlist);
router.post("/add", addToWishlist);
router.post("/remove", removeFromWishlist);

export default router;
