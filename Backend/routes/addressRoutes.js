import { Router } from "express";
import { getMyAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from "../controllers/addressController.js";

const router = Router();
router.get("/my", getMyAddresses);
router.post("/add", addAddress);
router.patch("/:id", updateAddress);
router.delete("/:id", deleteAddress);
router.post("/set-default", setDefaultAddress);

export default router;
