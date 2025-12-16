import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { products } from "../api";
import Icons from "../data/Icons";
import AdminLayout from "../components/AdminLayout";

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Torans/Bandarwaals",
    subCategory: "Marigold",
    images: [],
    sizes: [],
    colors: [],
    stock: "",
    bestseller: false,
    newArrival: false,
  });

  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"];
  
  const categories = [
    "Torans/Bandarwaals",
    "Siders/Hangings",
    "MDF Rangolis",
    "Scented Candles",
    "Backdrops",
    "Gift Items"
  ];

  const subcategoriesMap = {
    "Torans/Bandarwaals": ["Marigold", "Pearl", "Beads", "Embroidered"],
    "Siders/Hangings": ["Marigold", "Pearl", "Beads", "Embroidered"],
    "MDF Rangolis": ["Small", "Medium", "Large", "Custom"],
    "Scented Candles": ["Lavender", "Rose", "Jasmine", "Sandalwood", "Mixed"],
    "Backdrops": ["Wedding", "Birthday", "Festival", "Custom"],
    "Gift Items": ["Hampers", "Decorative", "Personalized", "Seasonal"]
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "category") {
      setFormData((prev) => ({
        ...prev,
        category: value,
        subCategory: subcategoriesMap[value]?.[0] || ""
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle file selection
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...previews]);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  // Remove image from selection
  const removeImage = (index) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const toggleSize = (size) => {
    setFormData((prev) => {
      if (prev.sizes.includes(size)) {
        return { ...prev, sizes: prev.sizes.filter((s) => s !== size) };
      } else {
        return { ...prev, sizes: [...prev.sizes, size] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      alert("Please select at least one image");
      return;
    }

    setLoading(true);
    setUploadingImages(true);

    try {
      // Convert all files to base64
      const base64Images = await Promise.all(
        selectedFiles.map(file => fileToBase64(file))
      );

      // Upload images to Cloudinary
      const uploadResponse = await fetch("http://localhost:8080/upload/multiple", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ images: base64Images }),
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload images");
      }

      const uploadData = await uploadResponse.json();
      
      if (!uploadData.success) {
        throw new Error(uploadData.error || "Failed to upload images");
      }

      setUploadingImages(false);

      // Extract image URLs
      const imageUrls = uploadData.images.map(img => img.url);

      // Create product with uploaded image URLs
      const payload = {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: Number(formData.stock),
        images: imageUrls,
      };

      await products.add(payload);
      alert("Product added successfully!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Failed to add product:", error);
      alert(error.message || "Failed to add product. Please try again.");
    } finally {
      setLoading(false);
      setUploadingImages(false);
    }
  };

  return (
    <AdminLayout>
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-serif text-gray-900 mb-8">Add New Product</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 space-y-6">
        
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
           <textarea
             name="description"
             value={formData.description}
             onChange={handleChange}
             required
             rows="4"
             className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
           ></textarea>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (Optional)</label>
            <input
              type="number"
              name="originalPrice"
              value={formData.originalPrice}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sub Category</label>
            <select
              name="subCategory"
              value={formData.subCategory}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
            >
              {(subcategoriesMap[formData.category] || []).map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sizes */}
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">Available Sizes</label>
           <div className="flex flex-wrap gap-2">
             {availableSizes.map((size) => (
               <button
                 key={size}
                 type="button"
                 onClick={() => toggleSize(size)}
                 className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                   formData.sizes.includes(size)
                     ? "bg-pink-600 text-white"
                     : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                 }`}
               >
                 {size}
               </button>
             ))}
           </div>
        </div>

        {/* Image Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
          
          {/* File Input */}
          <div className="mb-4">
            <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-orange-300 rounded-lg cursor-pointer hover:border-pink-500 transition-colors bg-orange-50 hover:bg-pink-50">
              <div className="text-center">
                <Icons.Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload images</span>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP up to 10MB each</p>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          {/* Image Previews */}
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border-2 border-orange-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Icons.Close className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

         {/* Flags */}
         <div className="flex gap-8">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="bestseller"
                checked={formData.bestseller}
                onChange={handleChange}
                className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500 border-gray-300"
              />
              <span className="text-gray-700">Mark as Bestseller</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="newArrival"
                checked={formData.newArrival}
                onChange={handleChange}
                className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500 border-gray-300"
              />
              <span className="text-gray-700">Mark as New Arrival</span>
            </label>
         </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`px-8 py-3 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {uploadingImages ? "Uploading Images..." : loading ? "Adding Product..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
    </AdminLayout>
  );
};

export default AddProduct;

