import express from "express";
import {
  getOverview,
  getUsers,
  getOrders,
  updateUserRole,
  adminLogin,
  updateOrderStatus,
  getAddresses,
  adminDeleteAddress,
  adminSetDefaultAddress,
  deleteUser,
} from "../controllers/adminController.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/overview", getOverview);
router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);
router.get("/orders", getOrders);
router.patch("/users/:id/role", updateUserRole);
router.patch("/orders/:id/status", updateOrderStatus);
router.get("/addresses", getAddresses);
router.delete("/addresses/:id", adminDeleteAddress);
router.post("/addresses/:id/default", adminSetDefaultAddress);

export default router;
