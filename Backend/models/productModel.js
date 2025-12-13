import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number }, // For strikethrough price
    category: { type: String, required: true }, // e.g., "Men", "Women", "Kids"
    subCategory: { type: String }, // e.g., "Topwear", "Bottomwear"
    images: [{ type: String, required: true }], // Array of image URLs
    sizes: [{ type: String }],
    colors: [{ type: String }], // Array of hex codes or names
    stock: { type: Number, default: 0 },
    bestseller: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ProductModel = mongoose.model("Product", productSchema);

export default ProductModel;
