import { useState } from "react";
import Icons from "../data/Icons";
import { api, orders, setAuthToken, addresses } from "../api";
import { useEffect, useContext } from "react";
import { UserContext } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config/api.config";

const Checkout = ({ cart, clearCart }) => {
  const navigate = useNavigate();
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const { setSavedAddresses } = useContext(UserContext);
  const [addr, setAddr] = useState({
    name: "",
    line1: "",
    line2: "",
    city: "",
    postalCode: "",
    phone: "",
    state: "",
  });
  const [addressesList, setAddressesList] = useState([]);
  useEffect(() => {
    const token = localStorage.getItem("token");
    setAuthToken(token);
    (async () => {
      try {
        const res = await addresses.getMy();
        const list = res.data.addresses || [];
        setAddressesList(list);
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault);
        if (def) {
          setAddr({
            name: def.name || "",
            line1: def.line1 || "",
            line2: def.line2 || "",
            city: def.city || "",
            postalCode: def.postalCode || "",
            phone: def.phone || "",
            state: def.state || "",
          });
        }
      } catch (e) {
        console.error("Failed to load addresses", e);
      }
    })();
  }, [setSavedAddresses]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Validate stock before payment
    try {
      for (const item of cart) {
        const productId = item.productId || item._id || item.id;
        if (!productId) {
          alert(`Invalid product in cart: ${item.name}`);
          return;
        }
        
        // Fetch current product stock
        // const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        // if (!response.ok) {
        //   alert(`Could not verify stock for: ${item.name}`);
        //   return;
        // }
        
        // const productData = await response.json();
        // const product = productData.product;
        const response = await api.get(`/products/${productId}`);
        const product = response.data.product;
        
        if (!product || !product.stock || product.stock === 0) {
          alert(`"${item.name}" is currently out of stock. Please remove it from your cart.`);
          return;
        }
        
        if (item.quantity > product.stock) {
          alert(`Only ${product.stock} units of "${item.name}" are available. Please update your cart.`);
          return;
        }
      }
    } catch (error) {
      console.error("Stock validation error:", error);
      alert("Failed to validate product availability. Please try again.");
      return;
    }

    const loadRazorpay = () =>
      new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });

    try {
      await loadRazorpay();
      const amountPaise = Math.round(total * 100);
      const { data } = await api.post("/payments/create-order", { amount: amountPaise });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Ecommerce Store",
        description: "Order payment",
        order_id: data.orderId,
        theme: { color: "#f97316" },
        handler: async function (response) {
          try {
            const verifyRes = await api.post("/payments/verify", {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            
            if (verifyRes.data?.success) {
              try {
                const orderRes = await orders.create({
                  items: cart.map((c) => ({
                    productId: c.productId || c._id || c.id,
                    name: c.name,
                    price: c.price,
                    quantity: c.quantity,
                    selectedSize: c.selectedSize,
                    selectedColor: c.selectedColor,
                    image: c.image,
                    customNote: c.customNote,
                  })),
                  totalAmount: total,
                  currency: data.currency,
                  deliveryAddress: {
                    name: addr.name,
                    phone: addr.phone,
                    line1: addr.line1,
                    line2: addr.line2,
                    city: addr.city,
                    state: addr.state,
                    postalCode: addr.postalCode,
                    country: "IN",
                  },
                  
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                  status: "created",
                });
                
                console.log("Order created successfully:", orderRes);
                setOrderId(data.orderId);
                setIsOrderPlaced(true);
                
                // Clear cart from database and local state
                try {
                  const token = localStorage.getItem("token");
                  if (token) {
                    setAuthToken(token);
                    await api.post("/cart/clear");
                  }
                  clearCart();
                } catch (clearError) {
                  console.error("Failed to clear cart:", clearError);
                  // Still clear local cart even if API call fails
                  clearCart();
                }
              } catch (orderError) {
                console.error("Order creation failed:", orderError);
                const errorMsg = orderError?.response?.data?.message || orderError?.message || "Failed to create order";
                alert(`Order creation failed: ${errorMsg}\n\nYour payment was successful but the order could not be saved. Please contact support with payment ID: ${response.razorpay_payment_id}`);
              }
            } else {
              alert("Payment verification failed");
            }
          } catch (verifyError) {
            console.error("Payment verification error:", verifyError);
            alert("Payment verification failed. Please contact support.");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Payment initialization failed. Please try again.";
      alert(msg);
      console.error(err);
    }
  };

  if (isOrderPlaced) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-lg bg-white p-10 rounded-3xl shadow-xl border border-orange-100 animate-fadeInUp">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 animate-bounce">
            <Icons.CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="font-serif text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
          <p className="text-lg text-pink-600 font-medium mb-4">Thank you for your purchase.</p>
          <p className="text-gray-500 mb-8">
            We appreciate your order from Priyanka's Collection. Your handmade items are being prepared with love and care.
            <br/><span className="text-sm mt-2 block">Order ID: #{orderId}</span>
          </p>
          <button 
            onClick={() => navigate("/shop")}
            className="px-8 py-3 bg-pink-600 text-white rounded-xl font-medium shadow-lg shadow-pink-200 hover:bg-pink-700 transition-all transform hover:scale-105"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12">
      <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl text-gray-900 mb-6 sm:mb-8 text-center animate-fadeInDown">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column - Form */}
        <div className="lg:col-span-2 space-y-8 animate-fadeInUp delay-100">
          
          {/* Shipping Address */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                <Icons.Truck className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl font-bold text-gray-900">Shipping Details</h2>
            </div>
           
            
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input required type="text" value={addr.name} onChange={(e)=>setAddr({...addr,name:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="Enter your full name" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                <input required type="text" value={addr.line1} onChange={(e)=>setAddr({...addr,line1:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="House no, Street name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input required type="text" value={addr.city} onChange={(e)=>setAddr({...addr,city:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="City" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                <input required type="text" value={addr.state} onChange={(e)=>setAddr({...addr,state:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="State" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pin Code</label>
                <input required type="text" value={addr.postalCode} onChange={(e)=>setAddr({...addr,postalCode:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="Pin Code" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input required type="tel" value={addr.phone} onChange={(e)=>setAddr({...addr,phone:e.target.value})} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300" placeholder="+91 98765 43210" />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={async () => {
                    // Check for duplicate address
                    const isDuplicate = addressesList.some(a => 
                      a.name.toLowerCase().trim() === addr.name.toLowerCase().trim() &&
                      a.line1.toLowerCase().trim() === addr.line1.toLowerCase().trim() &&
                      a.city.toLowerCase().trim() === addr.city.toLowerCase().trim() &&
                      a.state.toLowerCase().trim() === addr.state.toLowerCase().trim() &&
                      a.postalCode.trim() === addr.postalCode.trim() &&
                      a.phone.trim() === addr.phone.trim()
                    );
                    
                    if (isDuplicate) {
                      alert("This address is already saved!");
                      return;
                    }
                    
                    try {
                      const res = await addresses.add({ ...addr });
                      const updated = [res.data.address, ...addressesList];
                      setAddressesList(updated);
                      setSavedAddresses(updated);
                      alert("Address saved successfully!");
                    } catch (e) {
                      console.error("Failed to save address", e);
                      alert("Failed to save address. Please try again.");
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 text-sm font-medium transition-colors"
                >
                  Save Address
                </button>
              </div>
               {addressesList.length > 0 && (
              <div className="mb-4 space-y-2">
                <label className="block text-sm font-medium text-gray-700">Saved Addresses</label>
                {addressesList.map((a) => (
                  <div key={a._id} className="flex items-center justify-between p-3 rounded border">
                    <div className="text-sm text-gray-700">
                      <div className="font-medium">{a.name}</div>
                      <div>{a.line1}{a.line2 ? `, ${a.line2}` : ""}</div>
                      <div>{a.city}, {a.state} {a.postalCode}</div>
                      <div>{a.phone}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAddr({
                            name: a.name || "",
                            line1: a.line1 || "",
                            line2: a.line2 || "",
                            city: a.city || "",
                            postalCode: a.postalCode || "",
                            phone: a.phone || "",
                            state: a.state || "",
                          });
                        }}
                        className="px-3 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs"
                      >
                        Use
                      </button>
                      {!a.isDefault && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await addresses.setDefault(a._id);
                              const updated = addressesList.map((x) => ({ ...x, isDefault: x._id === a._id }));
                              setAddressesList(updated);
                              setSavedAddresses(updated);
                          } catch (e) {
                            console.error("Failed to set default address", e);
                          }
                        }}
                        className="px-3 py-2 rounded bg-orange-50 text-orange-600 hover:bg-orange-100 text-xs"
                      >
                        Set Default
                      </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await addresses.remove(a._id);
                            const updated = addressesList.filter((x) => x._id !== a._id);
                            setAddressesList(updated);
                            setSavedAddresses(updated);
                          } catch (e) {
                            console.error("Failed to remove address", e);
                          }
                        }}
                        className="px-3 py-2 rounded bg-red-50 text-red-600 hover:bg-red-100 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </form>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1 animate-fadeInUp delay-200">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 sticky top-24">
            <h2 className="font-serif text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item) => (
                <div key={item.productId || item._id || item.id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold text-pink-600">₹{item.price * item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{total}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-100 mt-2">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <button 
              form="checkout-form"
              type="submit"
              disabled={cart.length === 0}
              className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-orange-200 hover:bg-orange-700 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Place Order
            </button>
            <p className="text-xs text-center text-gray-400 mt-4 flex items-center justify-center gap-1">
              <Icons.CheckCircle className="w-3 h-3" /> Secure Checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Checkout;
