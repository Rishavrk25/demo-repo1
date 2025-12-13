import React, { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import Icons from "../data/Icons";

const AdminLayout = ({ children }) => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get("tab") || "overview";
  
  // Determine active section based on path or tab
  const getActiveId = () => {
    if (location.pathname.includes("/admin/add-product")) return "add-product";
    if (location.pathname.includes("/admin/products")) return "products";
    if (location.pathname.includes("/shop")) return "shop";
    if (activeTab === "users") return "users";
    if (activeTab === "orders") return "orders";
    if (activeTab === "addresses") return "addresses";
    if (activeTab === "messages") return "messages";
    return "overview";
  };

  const activeId = getActiveId();

  const NavItem = ({ id, label, icon: Icon, onClick, isActive }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
        isActive
          ? "bg-pink-600 text-white shadow-md shadow-pink-200 translate-x-1"
          : "text-gray-600 hover:bg-white hover:shadow-sm hover:text-pink-600"
      }`}
    >
      <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-gray-400 group-hover:text-pink-600"}`} />
      <span className="font-medium">{label}</span>
      {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/50" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your store, orders, and users</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
            <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="text-sm">
              <div className="font-medium text-gray-900">{user?.name || "Admin"}</div>
              <div className="text-gray-500 text-xs">{user?.email}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="sticky top-24 space-y-2">
              <NavItem 
                id="overview" 
                label="Overview" 
                icon={Icons.Star} 
                isActive={activeId === "overview"} 
                onClick={() => navigate("/admin?tab=overview")} 
              />
              <NavItem 
                id="products" 
                label="Products" 
                icon={Icons.ShoppingBag} 
                isActive={activeId === "products"}
                onClick={() => navigate("/admin/products")} 
              />
              <NavItem 
                id="add-product" 
                label="Add Product" 
                icon={Icons.Star} 
                isActive={activeId === "add-product"}
                onClick={() => navigate("/admin/add-product")} 
              />
              <NavItem 
                id="shop" 
                label="Shop Collection" 
                icon={Icons.ShoppingBag} 
                isActive={activeId === "shop"}
                onClick={() => navigate("/shop")} 
              />
              <NavItem 
                id="orders" 
                label="Orders" 
                icon={Icons.CreditCard} 
                isActive={activeId === "orders"} 
                onClick={() => navigate("/admin?tab=orders")} 
              />
              <NavItem 
                id="users" 
                label="Users" 
                icon={Icons.Facebook} 
                isActive={activeId === "users"} 
                onClick={() => navigate("/admin?tab=users")} 
              />
              <NavItem 
                id="addresses" 
                label="Addresses" 
                icon={Icons.MapPin} 
                isActive={activeId === "addresses"} 
                onClick={() => navigate("/admin?tab=addresses")} 
              />
              <NavItem 
                id="messages" 
                label="Messages" 
                icon={Icons.Mail} 
                isActive={activeId === "messages"} 
                onClick={() => navigate("/admin?tab=messages")} 
              />
            </div>
          </div>
          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminLayout;
