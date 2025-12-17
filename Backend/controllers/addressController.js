import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";
import AddressModel from "../models/addressModel.js";
import dotenv from "dotenv";
dotenv.config();

const getAuthUser = async (req) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);
    return user;
  } catch {
    return null;
  }
};

export const getMyAddresses = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addresses = await AddressModel.find({ userId: user._id }).sort({ isDefault: -1, createdAt: -1 });
    return res.json({ addresses });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch addresses" });
  }
};

export const addAddress = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const payload = req.body || {};
    const count = await AddressModel.countDocuments({ userId: user._id });
    const address = await AddressModel.create({
      userId: user._id,
      email: user.email,
      name: payload.name,
      phone: payload.phone,
      line1: payload.line1,
      line2: payload.line2,
      city: payload.city,
      state: payload.state,
      postalCode: payload.postalCode,
      country: payload.country || "IN",
      isDefault: count === 0 ? true : Boolean(payload.isDefault),
    });
    if (address.isDefault) {
      await AddressModel.updateMany({ userId: user._id, _id: { $ne: address._id } }, { $set: { isDefault: false } });
    }
    return res.status(201).json({ address });
  } catch (err) {
    return res.status(500).json({ message: "Failed to add address" });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const payload = req.body || {};
    const address = await AddressModel.findOneAndUpdate(
      { _id: id, userId: user._id },
      { $set: payload },
      { new: true }
    );
    if (!address) return res.status(404).json({ message: "Address not found" });
    return res.json({ address });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update address" });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const address = await AddressModel.findOneAndDelete({ _id: id, userId: user._id });
    if (!address) return res.status(404).json({ message: "Address not found" });
    // If default removed, set newest as default
    if (address.isDefault) {
      const newest = await AddressModel.findOne({ userId: user._id }).sort({ createdAt: -1 });
      if (newest) {
        newest.isDefault = true;
        await newest.save();
      }
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete address" });
  }
};

export const setDefaultAddress = async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.body;
    if (!id) return res.status(400).json({ message: "Missing id" });
    const address = await AddressModel.findOne({ _id: id, userId: user._id });
    if (!address) return res.status(404).json({ message: "Address not found" });
    await AddressModel.updateMany({ userId: user._id }, { $set: { isDefault: false } });
    address.isDefault = true;
    await address.save();
    return res.json({ address });
  } catch (err) {
    return res.status(500).json({ message: "Failed to set default address" });
  }
};
