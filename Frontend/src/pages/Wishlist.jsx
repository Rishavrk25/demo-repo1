import { useEffect, useState, useContext } from "react";
import { wishlist, setAuthToken } from "../api";
import { UserContext } from "../context/UserContext";
import Icons from "../data/Icons";
import { useNavigate } from "react-router-dom";
import PRODUCTS from "../data/Products";

const Wishlist = () => {
  const { isLoggedIn } = useContext(UserContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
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
    try {
      const res = await wishlist.remove(productId, name);
      setItems(res.data.wishlist || []);
    } catch (e) {
      console.error(e);
    }
  };

  const goToProduct = (it) => {
    let target = null;
    if (it.productId) {
      target = PRODUCTS.find((p) => String(p.id) === String(it.productId));
    }
    if (!target) {
      target = PRODUCTS.find((p) => p.name === it.name);
    }
    if (target) {
      navigate(`/product/${target.id}`);
    } else {
      alert("Product not found in catalog");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">Wishlist</h1>
      {loading ? (
        <div className="flex items-center gap-2 text-gray-500">
          <Icons.ShoppingBag className="w-5 h-5" /> Loading
        </div>
      ) : items.length === 0 ? (
        <p className="text-gray-500">No items in wishlist.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((it, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <img src={it.image} alt={it.name} className="w-full h-40 object-cover rounded mb-3 bg-gray-100" />
              <div className="font-medium">{it.name}</div>
              <div className="text-sm text-gray-600">₹{it.price}</div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => goToProduct(it)}
                  className="px-4 py-2 rounded bg-orange-600 text-white hover:bg-orange-700 flex items-center gap-2"
                >
                  <Icons.ShoppingBag className="w-4 h-4" />
                  Add to Seva
                </button>
                <button
                  onClick={() => remove(it.productId, it.name)}
                  className="px-4 py-2 rounded bg-red-50 text-red-600 hover:bg-red-100"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
