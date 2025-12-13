import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { products } from "../api";
import Icons from "../data/Icons";
import AdminLayout from "../components/AdminLayout";

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Torans/Bandarwaals",
    subCategory: "Marigold",
    images: [""], // Start with one empty string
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
      // Reset subcategory when category changes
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

  const handleImageChange = (index, value) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData({ ...formData, images: newImages });
  };

  const addImageField = () => {
    setFormData({ ...formData, images: [...formData.images, ""] });
  };

  const removeImageField = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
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
    setLoading(true);

    try {
      // Clean up images (remove empty strings)
      const cleanedImages = formData.images.filter((img) => img.trim() !== "");
      
      const payload = {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        stock: Number(formData.stock),
        images: cleanedImages,
      };

      await products.add(payload);
      alert("Product added successfully!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Failed to add product:", error);
      alert("Failed to add product. Please check your inputs.");
    } finally {
      setLoading(false);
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

        {/* Images */}
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">Image URLs</label>
           <div className="space-y-3">
             {formData.images.map((url, index) => (
               <div key={index} className="flex gap-2">
                 <input
                   type="text"
                   value={url}
                   onChange={(e) => handleImageChange(index, e.target.value)}
                   placeholder="https://example.com/image.jpg"
                   className="flex-1 px-4 py-2 border border-orange-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                 />
                 {formData.images.length > 1 && (
                   <button
                     type="button"
                     onClick={() => removeImageField(index)}
                     className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                   >
                     <Icons.Close className="w-5 h-5"/>
                   </button>
                 )}
               </div>
             ))}
             <button
               type="button"
               onClick={addImageField}
               className="text-sm text-pink-600 font-medium hover:underline"
             >
               + Add another image URL
             </button>
           </div>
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
            {loading ? "Adding Product..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
    </AdminLayout>
  );
};

export default AddProduct;
