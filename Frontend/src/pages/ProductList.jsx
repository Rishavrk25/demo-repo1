import React, { useEffect, useState } from "react";
import { products } from "../api";
import { useNavigate } from "react-router-dom";
import Icons from "../data/Icons";
import AdminLayout from "../components/AdminLayout";

const ProductList = () => {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await products.getAll();
      if (res.data.success) {
        setProductList(res.data.products);
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await products.delete(id);
      setProductList((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
        alert("Failed to delete product");
    }
  };

  if (loading) {
     return <AdminLayout><div className="flex justify-center h-64 items-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div></div></AdminLayout>
  }

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-serif text-gray-900">Products</h1>
        <button
          onClick={() => navigate("/admin/add-product")}
          className="px-6 py-2 rounded-full bg-pink-600 text-white font-medium hover:bg-pink-700 transition"
        >
          + Add New Product
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        {/* ... table content ... */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-orange-50 border-b border-orange-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Image</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Price</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Stock</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {productList.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <img 
                        src={product.images[0] || "https://via.placeholder.com/50"} 
                        alt={product.name} 
                        className="w-12 h-12 rounded object-cover border border-gray-200"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500 truncate max-w-[200px]">{product.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded-full">
                        {product.category}
                    </span>
                    {product.subCategory && (
                         <span className="ml-1 inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                            {product.subCategory}
                         </span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    ₹{product.price}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                        {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                        onClick={() => handleDelete(product._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                        title="Delete Product"
                    >
                        <Icons.Trash className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              
              {productList.length === 0 && (
                <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        No products found. Start by adding one!
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProductList;
