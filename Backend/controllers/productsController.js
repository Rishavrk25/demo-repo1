import ProductModel from "../models/productModel.js";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

// Configure Cloudinary (ensure these env vars are set)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const addProduct = async (req, res) => {
  try {
    const { name, description, price, originalPrice, category, subCategory, sizes, colors, bestseller, newArrival, stock, images } = req.body;

    // In a real app with file upload, we'd handle req.files. 
    // Here we assume 'images' is an array of URLs or base64 strings if sent from frontend.
    // Ideally, frontend uploads to Cloudinary and sends URLs, OR backend handles upload.
    // For simplicity, let's assume frontend sends an array of image URLs (strings).

    const product = new ProductModel({
      name,
      description,
      price,
      originalPrice,
      category,
      subCategory,
      sizes: sizes || [],
      colors: colors || [],
      bestseller: bestseller || false,
      newArrival: newArrival || false,
      stock: stock || 0,
      images: images || [], // Expecting array of URLs
    });

    await product.save();
    return res.status(201).json({ success: true, message: "Product added successfully", product });

  } catch (error) {
    console.error("Add product error:", error);
    return res.status(500).json({ success: false, message: "Failed to add product" });
  }
};

export const listProducts = async (req, res) => {
  try {
    const products = await ProductModel.find({}).sort({ createdAt: -1 });
    return res.json({ success: true, products });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch products" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await ProductModel.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete product" });
  }
};

export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await ProductModel.findById(id);
        if(!product) return res.status(404).json({ success: false, message: "Product not found" });
        return res.json({ success: true, product });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to fetch product" });
    }
}
