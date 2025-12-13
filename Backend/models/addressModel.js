import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
    email: { type: String, index: true },
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: "IN" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const AddressModel = mongoose.model("addresses", addressSchema);
export default AddressModel;
