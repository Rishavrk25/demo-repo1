import { useNavigate } from "react-router-dom";
import Icons from "../data/Icons";
import { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/UserContext";
import { wishlist, setAuthToken, products } from "../api";
const ProductCard = ({ product, onDelete }) => {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useContext(UserContext);
  const [toast, setToast] = useState("");
  const isAdmin = isLoggedIn && user?.role === "admin";
  
  useEffect(() => {
    const token = localStorage.getItem("token");
    setAuthToken(token);
  }, []);
  
  const addToWishlist = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await wishlist.add({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      });
      setToast("Added to wishlist");
      setTimeout(() => setToast(""), 1500);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }
    try {
      await products.delete(product.id);
      setToast("Product deleted");
      setTimeout(() => {
        setToast("");
        if (onDelete) onDelete(product.id);
      }, 1000);
    } catch (e) {
      console.error(e);
      setToast("Failed to delete");
      setTimeout(() => setToast(""), 2000);
    }
  };

  return (
  <div 
    onClick={() => {
      if (!isAdmin) {
        navigate(`/product/${product.id}`);
        window.scrollTo(0, 0);
      }
    }}
    className={`group bg_white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 ease-out overflow-hidden border border-orange-50 flex flex-col h-full transform hover:-translate-y-2 ${!isAdmin ? 'cursor-pointer' : ''}`}
  >
    <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden bg-orange-50">
      <img 
        src={product.images?.[0] || product.image || "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=600"} 
        alt={product.name} 
        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-in-out"
        onError={(e) => {
           e.target.onerror = null; 
           e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=600"; 
        }}
      />
      <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex gap-1 sm:gap-2 z-10">
        {product.bestseller && (
          <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-orange-500 to-pink-600 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fadeIn">
            <Icons.Star className="w-2 h-2 sm:w-3 sm:h-3" fill="currentColor" />
            <span className="hidden sm:inline">BESTSELLER</span>
            <span className="sm:hidden">BEST</span>
          </span>
        )}
        {product.newArrival && (
          <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-pink-500 to-violet-600 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fadeIn">
            <Icons.Star className="w-2 h-2 sm:w-3 sm:h-3" fill="currentColor" />
            NEW
          </span>
        )}
      </div>
      {!isAdmin && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            addToWishlist();
          }} 
          className="absolute top-2 sm:top-3 right-2 sm:right-3 p-1.5 sm:p-2 bg-white/80 backdrop-blur-sm rounded-full text-pink-500 hover:bg-pink-500 hover:text-white transition-all duration-300 z-10 shadow-sm hover:shadow-md transform hover:scale-110"
        >
          <Icons.Heart className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}
      {isAdmin && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }} 
          className="absolute top-2 sm:top-3 right-2 sm:right-3 p-1.5 sm:p-2 bg-white/80 backdrop-blur-sm rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 z-10 shadow-sm hover:shadow-md transform hover:scale-110"
          title="Delete Product"
        >
          <Icons.Trash className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}
      {toast && (
        <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 bg-pink-600 text-white text-[10px] sm:text-xs px-2 sm:px-3 py-1 sm:py-2 rounded-lg shadow-md animate-fadeIn">
          {toast}
        </div>
      )}
    </div>
    
    <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-grow">
      <div className="text-[10px] sm:text-xs text-orange-600 font-semibold mb-1 uppercase tracking-wider">{product.category}</div>
      <h3 className="font-serif text-sm sm:text-base md:text-lg text-gray-800 font-medium leading-tight mb-2 flex-grow group-hover:text-pink-600 transition-colors duration-300 line-clamp-2">{product.name}</h3>
      <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{product.description}</p>
      
      <div className="flex items-center justify-between mt-auto">
        <span className="text-lg sm:text-xl font-bold text-gray-900">₹{product.price}</span>
      </div>
    </div>
  </div>
);
};



export default ProductCard;
