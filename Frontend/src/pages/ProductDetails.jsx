import { useNavigate, useParams } from "react-router-dom";
// import PRODUCTS from "../data/Products"; // Removed
import { useState, useEffect } from "react";
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import { products as productsApi } from "../api";

const ProductDetails = ({ onAddToCart}) => {
 
  const { user, isLoggedIn } = useContext(UserContext);
  const { id } = useParams();
  const navigate = useNavigate();
  // const product = PRODUCTS.find(p => p.id === parseInt(id)); // Removed
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [selectedColor, setSelectedColor] = useState('Red');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await productsApi.getById(id);
        if (res.data.success) {
            setProduct(res.data.product);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return (
     <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
    </div>
  );

  if (!product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <h2 className="text-2xl font-serif text-gray-900">Product not found</h2>
      <button onClick={() => navigate('/shop')} className="text-pink-600 hover:underline">Back to Shop</button>
    </div>
  );

  const showSize = product.category !== 'Decorative'; // Assuming 'category' is mapped correctly
  // Note: Backend has 'sizes' array. We should use it if available.
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const colors = product.colors && product.colors.length > 0 ? product.colors : ['Red', 'Pink', 'Blue', 'Green'];

const handleAddToCart = async () => {
  if (!isLoggedIn) {
    alert("Please login first");
    navigate("/login");
    return;
  }

  // Check stock availability
  if (!product.stock || product.stock === 0) {
    alert("This product is currently out of stock");
    return;
  }

  if (quantity > product.stock) {
    alert(`Only ${product.stock} items available in stock`);
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    alert("Session expired, please login again");
    navigate("/login");
    return;
  }

  const cartItem = {
    productId: product._id,
    name: product.name,
    price: product.price,
    quantity,
    selectedSize: showSize ? size : null,
    selectedColor,
    image: product.images?.[0] || product.image,
    customNote: note,
  };

  try {
    const res = await fetch("http://localhost:8080/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        userId: user._id,
        email: user.email,
        item: cartItem,
      }),
    });

    const data = await res.json();
    console.log("Saved to DB:", data);
  } catch (error) {
    console.error("Error saving to DB:", error);
  }
};


 

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <button 
          onClick={() => navigate('/shop')}
          className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors mb-6 font-medium group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Shop
        </button>

        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Image Gallery Section */}
            <div className="h-[50vh] md:h-full relative bg-gray-100 flex flex-col">
              {/* Main Image Display */}
              <div className="flex-1 relative overflow-hidden">
                <img 
                  src={product.images?.[selectedImageIndex] || product.images?.[0] || product.image || "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800"} 
                  alt={`${product.name} - Image ${selectedImageIndex + 1}`}
                  className="w-full h-full object-cover transition-all duration-500 ease-in-out"
                  onError={(e) => {
                    console.log("Product image failed to load:", product.images?.[selectedImageIndex]);
                    e.target.onerror = null;
                    e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800";
                  }}
                  onLoad={() => console.log("Product image loaded:", product.images?.[selectedImageIndex])}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                
                {/* Image Counter Badge */}
                {product.images && product.images.length > 1 && (
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium">
                    {selectedImageIndex + 1} / {product.images.length}
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {product.images && product.images.length > 1 && (
                <div className="bg-white/95 backdrop-blur-sm p-4 border-t border-gray-200">
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {product.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-300 transform hover:scale-105 ${
                          selectedImageIndex === index 
                            ? 'border-pink-600 ring-2 ring-pink-200 scale-105' 
                            : 'border-gray-200 hover:border-pink-300'
                        }`}
                      >
                        <img 
                          src={image} 
                          alt={`${product.name} thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=200";
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-bold tracking-wide uppercase mb-3">
                  {product.mainCategory} • {product.category}
                </span>
                <h1 className="font-serif text-4xl text-gray-900 mb-2">{product.name}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <p className="text-2xl font-bold text-gray-900">₹{product.price}</p>
                  <div className="flex items-center gap-1 text-amber-400 font-bold text-sm bg-amber-50 px-2 py-1 rounded-md">
                    <Star className="w-4 h-4 fill-current" />
                    {product.rating || "4.8"} (124 reviews)
                  </div>
                  <div className={`px-3 py-1 rounded-md text-xs font-bold ${
                    product.stock > 10 ? 'bg-green-100 text-green-700' : 
                    product.stock > 0 ? 'bg-orange-100 text-orange-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {product.description || "Experience the finest quality craftsmanship. Designed with attention to detail and made from premium materials to ensure lasting beauty and comfort."}
                </p>
              </div>

              <div className="space-y-6">
                {/* Color Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-3">Select Color</label>
                  <div className="flex gap-3">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedColor === color ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.toLowerCase() === 'red' ? '#ef4444' : color.toLowerCase() === 'pink' ? '#db2777' : color.toLowerCase() === 'blue' ? '#3b82f6' : '#22c55e' }}
                        title={color}
                      >
                        {selectedColor === color && <Check className="w-5 h-5 text-white drop-shadow-md" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selection */}
                {showSize && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-medium text-gray-900">Select Size</label>
                      <button className="text-xs text-pink-600 underline hover:text-pink-700">Size Guide</button>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {sizes.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSize(s)}
                          className={`w-12 h-12 rounded-xl flex items-center justify-center font-medium transition-all ${
                            size === s 
                            ? 'bg-gray-900 text-white shadow-lg transform -translate-y-1' 
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Custom Note */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Custom Note (Optional)</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add gift message or special instructions..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none text-sm transition-all resize-none h-24 bg-gray-50 focus:bg-white"
                  />
                </div>

                {/* Quantity & Action */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200 w-fit">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 text-gray-500 hover:text-gray-900 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-gray-900">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}
                      disabled={quantity >= (product.stock || 1)}
                      className="p-3 text-gray-500 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <button 
                    onClick={handleAddToCart}
                    disabled={!product.stock || product.stock === 0}
                    className="flex-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg shadow-pink-200 hover:shadow-pink-300 transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    <ShoppingBag className="w-5 h-5" />
                    {product.stock > 0 ? `Add to Cart - ₹${(product.price * quantity).toFixed(2)}` : 'Out of Stock'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ProductDetails;