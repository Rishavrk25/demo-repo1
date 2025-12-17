import { useEffect, useState, useContext } from "react";
import { orders, setAuthToken } from "../api";
import { UserContext } from "../context/UserContext";
import Icons from "../data/Icons";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const MyOrders = () => {
  const { isLoggedIn } = useContext(UserContext);
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const res = await orders.getMy();
      setList(res.data.orders || []);
    } catch {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    setAuthToken(token);
    fetchOrders();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchOrders(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-10">
      {/* Back to Home Button */}
      <button
        onClick={() => navigate("/")}
        className="group flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-pink-600 transition-all duration-300 mb-4 sm:mb-6 hover:gap-3"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span>Back to Home</span>
      </button>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-gray-900">My Orders</h1>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors disabled:opacity-50 text-sm"
        >
          <Icons.Menu className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-gray-500">
          <Icons.ShoppingBag className="w-5 h-5" /> Loading
        </div>
      ) : list.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {list.map((o) => (
            <div key={o._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
                <div className="text-xs sm:text-sm text-gray-600">Order #{o.razorpayOrderId || o._id.slice(-6)}</div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1 rounded-full font-medium uppercase ${
                    o.status === 'completed' ? 'bg-green-100 text-green-700' :
                    o.status === 'dispatched' ? 'bg-blue-100 text-blue-700' :
                    o.status === 'in-progress' ? 'bg-orange-100 text-orange-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{o.status}</span>
                  <span className="text-sm sm:text-base font-medium text-pink-600">₹{o.totalAmount}</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {o.items.map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2 sm:gap-3">
                    <img 
                      src={it.image} 
                      alt={it.name} 
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded object-cover bg-gray-100 flex-shrink-0"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=200";
                      }}
                    />
                    <div className="text-xs sm:text-sm min-w-0">
                      <div className="font-medium text-gray-900 truncate">{it.name}</div>
                      <div className="text-gray-500">Qty: {it.quantity}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
