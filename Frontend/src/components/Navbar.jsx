import { useLocation, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import Icons from "../data/Icons";
import { UserContext } from "../context/UserContext";
import GoogleLoginButton from "./GoogleLoginButton";
import { useRef } from "react";
import { useEffect } from "react";

const Navbar = ({
  setIsCartOpen,
  totalItems,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) => {
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoggedIn, logout } = useContext(UserContext);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen]);

  // Debug logging
  if (isLoggedIn) {
    // console.log("Navbar - User:", user);
    // console.log("Navbar - Picture:", user?.picture);
  }

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-orange-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          {/* Logo */}
          <div
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group"
            onClick={() => {
              if (!(isLoggedIn && user?.role === "admin")) {
                navigate("/");
              }
            }}
          >
            {/* Decorative Icon */}
            <div className="relative">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-pink-500 via-rose-500 to-violet-600 rounded-full flex items-center justify-center shadow-lg shadow-pink-300/50 group-hover:shadow-xl group-hover:shadow-pink-400/60 transition-all duration-500 transform group-hover:rotate-12 group-hover:scale-110">
                <Icons.Sparkles className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
              </div>
              {/* Decorative ring */}
              <div className="absolute inset-0 rounded-full border-2 border-pink-300 opacity-0 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500"></div>
            </div>
            
            {/* Text Logo */}
            <div className="flex flex-col">
              <h1 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-pink-600 via-rose-500 to-violet-600 bg-clip-text text-transparent tracking-tight transition-all duration-300 group-hover:from-pink-500 group-hover:via-rose-400 group-hover:to-violet-500">
                Priyanka's
              </h1>
              <p className="text-[10px] sm:text-xs font-semibold text-orange-500 uppercase tracking-[0.2em] -mt-1 transition-colors duration-300 group-hover:text-pink-600">
                Collection
              </p>
            </div>
          </div>

          {/* Desktop Nav - Hidden on mobile */}
          <div className="hidden md:flex items-center space-x-4 lg:space-x-6">
            {!(isLoggedIn && user?.role === "admin") && (
              <button
                onClick={() => navigate("/")}
                className={`text-sm font-medium transition-all duration-300 relative cursor-pointer group ${
                  isActive("/")
                    ? "text-pink-600"
                    : "text-gray-600 hover:text-pink-600"
                }`}
              >
                Home
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-pink-600 transition-all duration-300 ${
                    isActive("/") ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                ></span>
              </button>
            )}
            {!(isLoggedIn && user?.role === "admin") && (
              <>
                <button
                  onClick={() => navigate("/shop")}
                  className={`text-sm font-medium cursor-pointer transition-all duration-300 relative group ${
                    isActive("/shop")
                      ? "text-pink-600"
                      : "text-gray-600 hover:text-pink-600"
                  }`}
                >
                  Shop Collection
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-pink-600 transition-all duration-300 ${
                      isActive("/shop") ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </button>
                <button
                  onClick={() => navigate("/about")}
                  className={`cursor-pointer text-sm font-medium transition-all duration-300 relative group ${
                    isActive("/about")
                      ? "text-pink-600"
                      : "text-gray-600 hover:text-pink-600"
                  }`}
                >
                  About Us
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-pink-600 transition-all duration-300 ${
                      isActive("/about") ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </button>
                <button
                  onClick={() => navigate("/contact")}
                  className={`cursor-pointer text-sm font-medium transition-all duration-300 relative group ${
                    isActive("/contact")
                      ? "text-pink-600"
                      : "text-gray-600 hover:text-pink-600"
                  }`}
                >
                  Contact
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-pink-600 transition-all duration-300 ${
                      isActive("/contact") ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </button>
              </>
            )}
          </div>

          {/* Icons & Auth */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Shopping Cart - Hidden for Admin */}
            {!(isLoggedIn && user?.role === "admin") && (
              <button
                className="cursor-pointer relative p-2 text-gray-600 hover:text-pink-600 transition-colors duration-300 transform hover:scale-110"
                onClick={() => setIsCartOpen(true)}
              >
                <Icons.ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 sm:w-5 sm:h-5 bg-orange-500 text-white text-[10px] sm:text-xs flex items-center justify-center rounded-full font-bold shadow-sm animate-scaleIn">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            {/* User Profile / Auth */}

            {isLoggedIn && user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => {
                    setIsProfileOpen(!isProfileOpen);
                  }}
                  className="cursor-pointer group relative flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-br from-pink-50 via-violet-50 to-orange-50 hover:from-pink-100 hover:via-violet-100 hover:to-orange-100 border border-pink-200/50 hover:border-pink-300 shadow-sm hover:shadow-md transition-all duration-300 transform hover:scale-105"
                >
                  {/* Avatar with animated ring */}
                  <div className="relative">
                    {user.picture ? (
                      <img
                        src={user.picture}
                        alt={user.name}
                        className="w-7 h-7 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-white shadow-md"
                        onError={(e) => {
                          // Fallback to initials if image fails to load
                          e.target.style.display = "none";
                          const fallbackDiv =
                            e.target.parentElement?.querySelector(
                              ".initials-avatar"
                            );
                          if (fallbackDiv) fallbackDiv.style.display = "flex";
                        }}
                      />
                    ) : null}
                    {!user.picture && (
                      <div className="initials-avatar w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-pink-500 via-rose-500 to-violet-600 flex items-center justify-center text-white text-xs sm:text-sm font-bold ring-2 ring-white shadow-md">
                        {user.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                    )}
                    {user.picture && (
                      <div className="initials-avatar w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-pink-500 via-rose-500 to-violet-600 flex items-center justify-center text-white text-xs sm:text-sm font-bold ring-2 ring-white shadow-md hidden">
                        {user.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                    )}
                    {/* Animated ring on hover */}
                    <div className="absolute inset-0 rounded-full border-2 border-pink-400 opacity-0 group-hover:opacity-100 scale-100 group-hover:scale-125 transition-all duration-500"></div>
                    {/* Online status indicator */}
                    <div className="absolute bottom-0 right-0 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
                  </div>
                  
                  {/* User name with chevron */}
                  <div className="hidden md:flex items-center gap-1.5">
                    <span className="text-sm font-semibold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                      {user.name?.split(" ")[0]}
                    </span>
                    <Icons.ChevronDown className={`w-4 h-4 text-gray-600 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-72 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 z-50 overflow-hidden animate-fadeInDown" style={{ right: '-2rem' }}>
                    {/* User Info Header with Gradient Background */}
                    <div className="relative p-5 bg-gradient-to-br from-pink-500 via-rose-500 to-violet-600 text-white">
                      <div className="absolute inset-0 bg-black/10"></div>
                      <div className="relative flex items-center gap-3">
                        {user.picture ? (
                          <img
                            src={user.picture}
                            alt={user.name}
                            className="w-12 h-12 rounded-full object-cover ring-4 ring-white/30 shadow-lg"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-lg font-bold ring-4 ring-white/30 shadow-lg">
                            {user.name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold truncate drop-shadow-sm">
                            {user.name}
                          </p>
                          <p className="text-xs text-white/90 truncate">{user.email}</p>
                          {user?.role === "admin" && (
                            <span className="inline-block mt-1 px-2 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                              Admin
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Menu Items */}
                    <div className="py-2">
                      {user?.role === "admin" ? (
                        <>
                          
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              navigate("/orders");
                              setIsProfileOpen(false);
                            }}
                            className="w-full text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gradient-to-r hover:from-pink-50 hover:to-violet-50 transition-all duration-200 flex items-center gap-3 group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Icons.ShoppingBag className="w-4 h-4" />
                            </div>
                            <span>My Orders</span>
                          </button>
                          <button
                            onClick={() => {
                              navigate("/wishlist");
                              setIsProfileOpen(false);
                            }}
                            className="w-full text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gradient-to-r hover:from-pink-50 hover:to-violet-50 transition-all duration-200 flex items-center gap-3 group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Icons.Heart className="w-4 h-4" />
                            </div>
                            <span>Wishlist</span>
                          </button>
                        </>
                      )}
                    </div>
                    
                    {/* Logout Button */}
                    <div className="border-t border-gray-100 p-2">
                      <button
                        onClick={() => {
                          logout();
                          setIsProfileOpen(false);
                          navigate("/");
                        }}
                        className="w-full text-left px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 flex items-center gap-3 group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Icons.LogOut className="w-4 h-4" />
                        </div>
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="hidden md:block px-4 sm:px-6 py-2 sm:py-2.5 bg-gradient-to-r from-pink-500 to-violet-600 text-white font-semibold rounded-xl shadow-lg shadow-pink-300/50 hover:shadow-xl hover:shadow-pink-400/50 transition-all duration-300 transform hover:scale-105 text-sm"
                onClick={() => navigate("/login")}
              >
                Login
              </button>
            )}

            <button
              className="md:hidden p-2 text-gray-600 transition-transform active:scale-95"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <Icons.X className="w-6 h-6" />
              ) : (
                <Icons.Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-orange-100 animate-fadeInDown origin-top">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {isLoggedIn && user?.role === "admin" && (
              <button
                onClick={() => {
                  navigate("/admin?tab=overview");
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                Admin Dashboard
              </button>
            )}
            {!(isLoggedIn && user?.role === "admin") && (
              <button
                onClick={() => {
                  navigate("/");
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
              >
                Home
              </button>
            )}
            {!(isLoggedIn && user?.role === "admin") && (
              <>
                <button
                onClick={() => {
                    navigate("/shop");
                    setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                Shop Collection
                </button>
                <button
                  onClick={() => {
                    navigate("/about");
                    setIsMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  About Us
                </button>
                <button
                  onClick={() => {
                    navigate("/contact");
                    setIsMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  Contact
                </button>
              </>
            )}
            {!isLoggedIn && (
              <div className="pt-2">
                <button
                  onClick={() => {
                    navigate("/login");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-violet-600 text-white font-semibold rounded-xl shadow-lg shadow-pink-300/50 hover:shadow-xl hover:shadow-pink-400/50 transition-all duration-300 transform hover:scale-105"
                >
                  Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
