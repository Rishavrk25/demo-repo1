import { useEffect, useState, useContext } from "react";
import { wishlist, setAuthToken } from "../api";
import { UserContext } from "../context/UserContext";
import Icons from "../data/Icons";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

const Wishlist = () => {
  const { isLoggedIn } = useContext(UserContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    setAuthToken(token);
    const fetchWishlist = async () => {
      try {
        const res = await wishlist.getMy();
        setItems(res.data.wishlist || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [isLoggedIn]);

  const remove = async (productId, name) => {
    setRemovingId(productId || name);
    try {
      const res = await wishlist.remove(productId, name);
      setItems(res.data.wishlist || []);
    } catch (e) {
      console.error(e);
    } finally {
      setRemovingId(null);
    }
  };

  const goToProduct = (it) => {
    // Use productId directly if available
    if (it.productId) {
      navigate(`/product/${it.productId}`);
      window.scrollTo(0, 0);
    } else {
      alert("Product ID not found");
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-[60vh] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
          <p className="text-gray-500 font-medium">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  // Empty State
  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-pink-100 to-violet-100 mb-6">
            <Heart className="w-12 h-12 text-pink-500" />
          </div>
          <h2 className="font-serif text-3xl text-gray-900 mb-3">Your Wishlist is Empty</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Start adding items you love to your wishlist and keep track of your favorite products!
          </p>
          <button
            onClick={() => navigate("/shop")}
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-pink-500 to-violet-600 text-white font-semibold rounded-xl shadow-lg shadow-pink-300/50 hover:shadow-xl hover:shadow-pink-400/50 transition-all duration-300 transform hover:scale-105"
          >
            <ShoppingBag className="w-5 h-5" />
            Start Shopping
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      {/* Back to Home Button */}
      <button
        onClick={() => navigate("/")}
        className="group flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-pink-600 transition-all duration-300 mb-6 hover:gap-3"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home</span>
      </button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" fill="currentColor" />
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-gray-900">My Wishlist</h1>
        </div>
        <p className="text-gray-600 ml-13">
          {items.length} {items.length === 1 ? "item" : "items"} saved for later
        </p>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((it, idx) => (
          <div
            key={idx}
            className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1 animate-fadeInUp"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            {/* Image */}
            <div className="relative h-56 overflow-hidden bg-gray-50">
              <img
                src={it.image}
                alt={it.name}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                onError={(e) => {
                  e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=600";
                }}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Quick Remove Button */}
              <button
                onClick={() => remove(it.productId, it.name)}
                disabled={removingId === (it.productId || it.name)}
                className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 disabled:opacity-50"
              >
                {removingId === (it.productId || it.name) ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-current"></div>
                ) : (
                  <Trash2 className="w-5 h-5" />
                )}
              </button>

              {/* Category Badge */}
              {it.category && (
                <div className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold text-pink-600 shadow-sm">
                  {it.category}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-5">
              <h3 className="font-serif text-lg text-gray-900 font-medium mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors">
                {it.name}
              </h3>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold text-gray-900">₹{it.price}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => goToProduct(it)}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-pink-500 to-violet-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="mt-12 text-center">
        <button
          onClick={() => navigate("/shop")}
          className="inline-flex items-center gap-2 px-6 py-3 border-2 border-pink-200 text-pink-600 font-semibold rounded-xl hover:bg-pink-50 transition-all duration-300"
        >
          <Sparkles className="w-5 h-5" />
          Discover More Products
        </button>
      </div>
    </div>
  );
};

export default Wishlist;
