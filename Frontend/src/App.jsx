import React, { useState, useEffect, useContext } from "react";
import Icons from "./data/Icons";
import HERO_IMAGES from "./data/HeroImages";
// import PRODUCTS from "./data/Products"; // Removed hardcoded data
import CartDrawer from "./components/CartDrawer";
import Checkout from "./pages/Checkout";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Footer from "./components/Footer";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import ProductDetails from "./pages/ProductDetails";
import { UserProvider } from "./context/UserContext";
import { UserContext } from "./context/UserContext";
import LoginPage from "./pages/LoginPage";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";
import ProductList from "./pages/ProductList";
import { cart as cartApi, setAuthToken, products as productsApi } from "./api"; // Added productsApi

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState("home"); // 'home', 'shop', 'about', 'contact', 'checkout'
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeMainCategory, setActiveMainCategory] = useState("All");
  const [heroIndex, setHeroIndex] = useState(0);
  const [allProducts, setAllProducts] = useState([]); // State for products

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await productsApi.getAll();
        if (res.data.success) {
            // Map _id to id to match frontend expectation if necessary, 
            // but ideally we should just use _id everywhere. 
            // For compatibility with existing code that might use .id, let's add id: _id
            // Also map images[0] to image for components expecting a single image
            const mapped = res.data.products.map(p => ({
                ...p, 
                id: p._id,
                image: p.images && p.images.length > 0 ? p.images[0] : "https://via.placeholder.com/300"
            }));
            setAllProducts(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    };
    fetchProducts();
  }, []);


  const addToCart = async (product) => {
    const uniqueId = `${product.id}-${product.selectedColor || "default"}-${
      product.selectedSize || "default"
    }`;
    const cartItem = { ...product, cartItemId: uniqueId };

    const token = localStorage.getItem("token");
    if (token) {
      try {
        setAuthToken(token);
        const res = await cartApi.add({ item: cartItem });
        const items = res.data.cart?.items || [];
        if (items.length) {
          setCart(items);
        } else {
          setCart((prev) => {
            const existing = prev.find((i) => i.cartItemId === uniqueId);
            if (existing) {
              return prev.map((i) =>
                i.cartItemId === uniqueId
                  ? { ...i, quantity: i.quantity + product.quantity }
                  : i
              );
            }
            return [...prev, cartItem];
          });
        }
      } catch (e) {
        setCart((prev) => {
          const existing = prev.find((i) => i.cartItemId === uniqueId);
          if (existing) {
            return prev.map((i) =>
              i.cartItemId === uniqueId
                ? { ...i, quantity: i.quantity + product.quantity }
                : i
            );
          }
          return [...prev, cartItem];
        });
      }
      setIsCartOpen(true);
    } else {
      window.location.href = "/login";
    }
  };

  const updateQuantity = async (cartItemId, delta) => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        setAuthToken(token);
        const res = await cartApi.updateQty(cartItemId, delta);
        const items = res.data.cart?.items || [];
        if (items.length) setCart(items);
      } catch (e) {
        setCart((prev) =>
          prev.map((item) => {
            if (item.cartItemId === cartItemId) {
              return { ...item, quantity: Math.max(1, item.quantity + delta) };
            }
            return item;
          })
        );
      }
    } else {
      setCart((prev) =>
        prev.map((item) => {
          if (item.cartItemId === cartItemId) {
            return { ...item, quantity: Math.max(1, item.quantity + delta) };
          }
          return item;
        })
      );
    }
  };

  const removeItem = async (cartItemId) => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        setAuthToken(token);
        const res = await cartApi.remove(cartItemId);
        const items = res.data.cart?.items || [];
        if (items.length || items.length === 0) setCart(items);
      } catch (e) {
        setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      }
    } else {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const refreshCart = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        setAuthToken(token);
        const res = await cartApi.getMy();
        const items = res.data.cart?.items || [];
        setCart(items);
      } catch {}
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setAuthToken(token);
      (async () => {
        try {
          const res = await cartApi.getMy();
          const items = res.data.cart?.items || [];
          setCart(items);
        } catch {}
      })();
    }
  }, []);

  const filteredProducts = allProducts.filter((product) => {
    // When "All" is selected for main category, show all products
    // Otherwise, match the product's category with the selected main category
    const matchMain =
      activeMainCategory === "All" ||
      product.category === activeMainCategory;

    // When "All" is selected for subcategory, show all products
    // Otherwise, match the product's subCategory with the selected category
    const matchSub =
      activeCategory === "All" || product.subCategory === activeCategory;

    return matchMain && matchSub;
  });

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Smooth scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view]);

  // Carousel Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prevIndex) => (prevIndex + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <UserProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#FFFBF7] font-sans selection:bg-pink-100 selection:text-pink-900 overflow-x-hidden">
          {/* --- Global Animations Styles --- */}
          <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }

        .animate-fadeIn { animation: fadeIn 0.8s ease-out forwards; }
        .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; }
        .animate-fadeInDown { animation: fadeInDown 0.8s ease-out forwards; opacity: 0; }
        .animate-slideInRight { animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-scaleIn { animation: scaleIn 0.5s ease-out forwards; }
        .animate-blob { animation: blob 7s infinite; }
        
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-500 { animation-delay: 500ms; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        
        /* Smooth Scrollbar for drawer */
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { bg-gray-100; }
        .custom-scrollbar::-webkit-scrollbar-thumb { bg-gray-300; border-radius: 4px; }
      `}</style>

          {/* Navigation */}

          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            updateQuantity={updateQuantity}
            removeItem={removeItem}
            refreshCart={refreshCart}
            onCheckout={() => setView("checkout")}
          />

          {/* Main Content Area with Page Transition */}
          <div key={view} className="animate-fadeIn min-h-[calc(100vh-5rem)]">
            <Routes>
              <Route
                path="/checkout"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <ProtectedRoute>
                      <Checkout cart={cart} clearCart={clearCart} />
                    </ProtectedRoute>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <Home heroIndex={heroIndex} products={allProducts} /> 
                    <Footer />
                  </>
                }
              />
              <Route
                path="/shop"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <Shop
                      activeCategory={activeCategory}
                      setActiveCategory={setActiveCategory}
                      filteredProducts={filteredProducts}
                      activeMainCategory={activeMainCategory}
                      setActiveMainCategory={setActiveMainCategory}
                    />
                    <Footer />
                  </>
                }
              />
              <Route
                path="/about"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <About />
                    <Footer />
                  </>
                }
              />
              <Route
                path="/contact"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <Contact />
                    <Footer />
                  </>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <ProductDetails
                      onAddToCart={addToCart}
                      onNavigate={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <Footer />
                  </>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <AdminRoute>
                      <ProductList />
                    </AdminRoute>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/admin/add-product"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <AdminRoute>
                      <AddProduct />
                    </AdminRoute>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/orders"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <ProtectedRoute>
                      <MyOrders />
                    </ProtectedRoute>
                    <Footer />
                  </>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <>
                    <Navbar
                      view={view}
                      setView={setView}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      totalItems={totalItems}
                      isMobileMenuOpen={isMobileMenuOpen}
                      setIsMobileMenuOpen={setIsMobileMenuOpen}
                    />
                    <ProtectedRoute>
                      <Wishlist />
                    </ProtectedRoute>
                    <Footer />
                  </>
                }
              />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </UserProvider>
  );
}

function ProtectedRoute({ children }) {
  const { isLoggedIn } = useContext(UserContext);
  const navigate = useNavigate();

  if (isLoggedIn) return children;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 text-center">
        <h2 className="font-serif text-2xl text-gray-900 mb-2">Login required</h2>
        <p className="text-gray-600 mb-6">Login first to continue.</p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 rounded-lg bg-pink-600 text-white hover:bg-pink-700"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/shop")}
            className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Keep Browsing
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminRoute({ children }) {
  const { isLoggedIn, user } = useContext(UserContext);
  const navigate = useNavigate();
  if (isLoggedIn && user?.role === "admin") return children;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 text-center">
        <h2 className="font-serif text-2xl text-gray-900 mb-2">Admin only</h2>
        <p className="text-gray-600 mb-6">
          Login with an admin account to access this page.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-5 py-2 rounded-lg bg-pink-600 text-white hover:bg-pink-700"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
