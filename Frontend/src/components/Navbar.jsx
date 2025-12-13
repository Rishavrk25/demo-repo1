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
    console.log("Navbar - User:", user);
    console.log("Navbar - Picture:", user?.picture);
  }

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-orange-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => {
              if (!(isLoggedIn && user?.role === "admin")) {
                navigate("/");
              }
            }}
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white shadow-md group-hover:shadow-lg transition-all duration-500 transform group-hover:rotate-180">
              <Icons.Sun className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-gray-900 tracking-tight transition-colors group-hover:text-pink-600">
                Kanha Ki Chhav
              </h1>
              <p className="text-[10px] text-pink-600 uppercase tracking-widest font-bold">
                Divine Adornments
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="flex items-center space-x-6">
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
          <div className="flex items-center space-x-4">
            {/* Shopping Cart - Hidden for Admin */}
            {!(isLoggedIn && user?.role === "admin") && (
              <button
                className="cursor-pointer relative p-2 text-gray-600 hover:text-pink-600 transition-colors duration-300 transform hover:scale-110"
                onClick={() => setIsCartOpen(true)}
              >
                <Icons.ShoppingBag className="w-6 h-6" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 w-5 h-5 bg-orange-500 text-white text-xs flex items-center justify-center rounded-full font-bold shadow-sm animate-scaleIn">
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
                  className="cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-50 hover:bg-orange-100 transition"
                >
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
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
                    <div className="initials-avatar w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                  )}
                  {user.picture && (
                    <div className="initials-avatar w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold hidden">
                      {user.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                  )}
                </button>
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl z-50">
                    <div className="p-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    {user?.role === "admin" ? (
                      <>
                        <button
                          onClick={() => {
                            navigate("/admin?tab=overview");
                            setIsProfileOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                        >
                          Admin Dashboard
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            navigate("/account");
                            setIsProfileOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                        >
                          My Account
                        </button>
                        <button
                          onClick={() => {
                            navigate("/orders");
                            setIsProfileOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                        >
                          Orders
                        </button>
                        <button
                          onClick={() => {
                            navigate("/wishlist");
                            setIsProfileOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 transition"
                        >
                          Wishlist
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition border-t border-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="hidden md:block"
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
                <GoogleLoginButton />
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
