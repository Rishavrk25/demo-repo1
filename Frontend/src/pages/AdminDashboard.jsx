import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import Icons from "../data/Icons";
import AdminLayout from "../components/AdminLayout";

export default function AdminDashboard() {
  const { user } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [userQuery, setUserQuery] = useState("");
  const [orderQuery, setOrderQuery] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [messageQuery, setMessageQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [messageStatusFilter, setMessageStatusFilter] = useState("all");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const initialTab = searchParams.get("tab");
    if (initialTab && ["overview", "users", "orders", "addresses", "messages"].includes(initialTab)) {
      setActiveTab(initialTab);
    }
    const load = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [ovRes, usRes, orRes, adRes, msgRes] = await Promise.all([
          fetch("https://priyankas-collection.onrender.com/admin/overview", { headers }),
          fetch("https://priyankas-collection.onrender.com/admin/users", { headers }),
          fetch("https://priyankas-collection.onrender.com/admin/orders", { headers }),
          fetch("https://priyankas-collection.onrender.com/admin/addresses", { headers }),
          fetch("https://priyankas-collection.onrender.com/contact/all", { headers }),
        ]);
        const ov = await ovRes.json();
        const us = await usRes.json();
        const or = await orRes.json();
        const ad = await adRes.json();
        const msg = await msgRes.json();
        console.log("Messages response:", msg);
        console.log("Messages array:", msg.messages);
        setOverview(ov);
        setUsers(us.users || []);
        setOrders(or.orders || []);
        setAddresses(ad.addresses || []);
        setMessages(msg.messages || []);
        console.log("Messages state set to:", msg.messages || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, location.search]);

  const changeRole = async (id, role) => {
    try {
      const res = await fetch(`https://priyankas-collection.onrender.com/admin/users/${id}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === id ? { ...u, role: data.user.role } : u))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const changeOrderStatus = async (id, status) => {
    try {
      const res = await fetch(
        `https://priyankas-collection.onrender.com/admin/orders/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o._id === id ? { ...o, status: data.order.status } : o))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteAddressAdmin = async (id) => {
    try {
      const res = await fetch(`https://priyankas-collection.onrender.com/admin/addresses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAddresses((prev) => prev.filter((a) => a._id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const makeDefaultAdmin = async (id, userId) => {
    try {
      const res = await fetch(`https://priyankas-collection.onrender.com/admin/addresses/${id}/default`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setAddresses((prev) =>
          prev.map((a) =>
            a.userId === userId ? { ...a, isDefault: a._id === id } : a
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((o) => {
    const q = orderQuery.trim().toLowerCase();
    const statusOk = statusFilter === "All" || o.status === statusFilter;
    const emailOk = !q || (o.email || "").toLowerCase().includes(q);
    return statusOk && emailOk;
  });

  const filteredAddresses = addresses.filter((a) => {
    const q = addressQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (a.name || "").toLowerCase().includes(q) ||
      (a.email || "").toLowerCase().includes(q) ||
      (a.phone || "").toLowerCase().includes(q) ||
      (a.line1 || "").toLowerCase().includes(q) ||
      (a.city || "").toLowerCase().includes(q) ||
      (a.state || "").toLowerCase().includes(q) ||
      (a.postalCode || "").toLowerCase().includes(q) ||
      (a.country || "").toLowerCase().includes(q)
    );
  });

  const formatAmount = (amt, cur) => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: cur || "INR",
        maximumFractionDigits: 2,
      }).format(amt || 0);
    } catch {
      return `${amt} ${cur || "INR"}`;
    }
  };

  const reload = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ovRes, usRes, orRes, adRes] = await Promise.all([
        fetch("https://priyankas-collection.onrender.com/admin/overview", { headers }),
        fetch("https://priyankas-collection.onrender.com/admin/users", { headers }),
        fetch("https://priyankas-collection.onrender.com/admin/orders", { headers }),
        fetch("https://priyankas-collection.onrender.com/admin/addresses", { headers }),
      ]);
      const ov = await ovRes.json();
      const us = await usRes.json();
      const or = await orRes.json();
      const ad = await adRes.json();
      setOverview(ov);
      setUsers(us.users || []);
      setOrders(or.orders || []);
      setAddresses(ad.addresses || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };



// ... inside AdminDashboard component ...

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
        </div>
      </AdminLayout>
    );
  }

  // Helper for navigate/active logic handled by Layout now.
  
  return (
    <AdminLayout>
            {/* Overview Tab */}
            {overview && activeTab === "overview" && (
              <div className="animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <StatCard title="Total Users" value={overview.usersCount} icon={Icons.Facebook} color="blue" />
                  <StatCard title="Total Orders" value={overview.ordersCount} icon={Icons.CreditCard} color="green" />
                  <StatCard title="Total Products" value={overview.productsCount} icon={Icons.ShoppingBag} color="pink" />
                  <StatCard title="Addresses" value={overview.addressesCount} icon={Icons.MapPin} color="orange" />
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-8 text-center">
                    <h3 className="font-serif text-xl text-gray-900 mb-2">Welcome Back!</h3>
                    <p className="text-gray-500">Select a section from the sidebar to manage your store.</p>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="font-serif text-xl text-gray-900">User Management</h2>
                  <div className="relative">
                    <input
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      placeholder="Search users..."
                      className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all w-full sm:w-64"
                    />
                    <Icons.Menu className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map((u) => (
                        <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 flex items-center justify-center text-white font-bold text-xs">
                                    {u.name ? u.name[0].toUpperCase() : u.email[0].toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-medium text-gray-900">{u.name || "No Name"}</div>
                                    <div className="text-xs text-gray-500">{u.email}</div>
                                </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={async () => {
                                if (!window.confirm(`Are you sure you want to delete user ${u.name || u.email}?`)) return;
                                try {
                                  const token = localStorage.getItem("token");
                                  await fetch(`https://priyankas-collection.onrender.com/admin/users/${u._id}`, {
                                    method: "DELETE",
                                    headers: { Authorization: `Bearer ${token}` },
                                  });
                                  setUsers(users.filter(user => user._id !== u._id));
                                } catch (err) {
                                  console.error(err);
                                  alert("Failed to delete user");
                                }
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete User"
                            >
                              <Icons.Trash className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div className="space-y-4 animate-fadeIn">
                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="font-serif text-xl text-gray-900">Orders</h2>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative">
                            <input
                              value={orderQuery}
                              onChange={(e) => setOrderQuery(e.target.value)}
                              placeholder="Search orders..."
                              className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none w-full sm:w-64"
                            />
                             <Icons.Menu className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-4 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none bg-white cursor-pointer"
                        >
                          <option value="All">All Status</option>
                          <option value="in-progress">In Progress</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="completed">Completed</option>
                        </select>
                    </div>
                 </div>

                <div className="space-y-4">
                  {filteredOrders.map((o) => (
                    <div key={o._id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-6 border-b border-gray-50">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                                    o.status === 'completed' ? 'bg-green-100 text-green-700' :
                                    o.status === 'dispatched' ? 'bg-blue-100 text-blue-700' :
                                    o.status === 'in-progress' ? 'bg-orange-100 text-orange-700' :
                                    'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {o.status}
                                </span>
                                <span className="text-gray-400 text-sm">#{o._id.slice(-6)}</span>
                            </div>
                            <div className="text-sm text-gray-500">
                                {new Date(o.createdAt).toLocaleString()} • {o.email}
                            </div>
                        </div>
                        <div className="text-right mt-2 sm:mt-0">
                             <div className="text-2xl font-bold text-gray-900">{formatAmount(o.totalAmount, o.currency)}</div>
                             <div className="text-xs text-gray-400 uppercase">{o.currency || "INR"}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-3">
                             {o.items?.map((it, idx) => {
                               console.log("Order item:", it); // Debug log
                               return (
                                 <div key={idx} className="flex gap-3">
                                     <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-200">
                                        {it.image ? (
                                          <img 
                                            src={it.image} 
                                            className="w-full h-full object-cover" 
                                            alt={it.name}
                                            onError={(e) => {
                                              console.log("Image failed to load:", it.image);
                                              e.target.onerror = null;
                                              e.target.src = "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=200";
                                            }}
                                            onLoad={() => console.log("Image loaded successfully:", it.image)}
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                            <Icons.ShoppingBag className="w-6 h-6 text-gray-400" />
                                          </div>
                                        )}
                                     </div>
                                     <div className="flex-1">
                                         <div className="text-sm font-medium text-gray-900">{it.name}</div>
                                         <div className="text-xs text-gray-500">
                                             {it.quantity} x {formatAmount(it.price, o.currency)}
                                             {it.selectedSize && ` • ${it.selectedSize}`}
                                         </div>
                                     </div>
                                 </div>
                               );
                             })}
                        </div>
                        <div>
                             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Delivery Details</h4>
                             {o.deliveryAddress ? (
                                <div className="text-sm text-gray-600 bg-gray-50/50 p-3 rounded-xl">
                                    <div className="font-medium text-gray-900 mb-1">{o.deliveryAddress.name}</div>
                                    <div className="leading-relaxed">
                                        {[o.deliveryAddress.line1, o.deliveryAddress.city, o.deliveryAddress.state, o.deliveryAddress.postalCode].filter(Boolean).join(", ")}
                                    </div>
                                    <div className="mt-2 text-gray-500">{o.deliveryAddress.phone}</div>
                                </div>
                             ) : <span className="text-sm text-gray-400">No address details</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-50">
                            <div className="text-xs text-gray-400 font-mono">
                                {o.razorpayPaymentId && `Ref: ${o.razorpayPaymentId}`}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => changeOrderStatus(o._id, "in-progress")}
                                    className="px-4 py-2 rounded-lg bg-orange-50 text-orange-700 text-sm font-medium hover:bg-orange-100 transition-colors"
                                >
                                    Mark In Progress
                                </button>
                                <button
                                    onClick={() => changeOrderStatus(o._id, "dispatched")}
                                    className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-colors"
                                >
                                    Mark Dispatched
                                </button>
                                <button
                                    onClick={() => changeOrderStatus(o._id, "completed")}
                                    className="px-4 py-2 rounded-lg bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 transition-colors"
                                >
                                    Mark Completed
                                </button>
                            </div>
                      </div>
                    </div>
                  ))}
                  {filteredOrders.length === 0 && (
                      <div className="text-center py-12 text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200">
                          No orders found matching your filters.
                      </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Addresses Tab */}
            {activeTab === "addresses" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
                     <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4">
                        <h2 className="font-serif text-xl text-gray-900">Address Book</h2>
                        <div className="relative">
                            <input
                              value={addressQuery}
                              onChange={(e) => setAddressQuery(e.target.value)}
                              placeholder="Search addresses..."
                              className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none w-64"
                            />
                            <Icons.MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                     </div>
                     <div className="divide-y divide-gray-100">
                         {filteredAddresses.map((a) => (
                             <div key={a._id} className="p-4 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                 <div>
                                     <div className="flex items-center gap-2 mb-1">
                                         <span className="font-medium text-gray-900">{a.name}</span>
                                         {a.isDefault && <span className="px-2 py-0.5 bg-pink-100 text-pink-700 text-[10px] font-bold uppercase rounded-full tracking-wide">Default</span>}
                                     </div>
                                     <div className="text-sm text-gray-500 mb-1">
                                         {[a.line1, a.line2, a.city, a.state, a.postalCode].filter(Boolean).join(", ")}
                                     </div>
                                     <div className="text-xs text-gray-400 flex items-center gap-2">
                                         <span>{a.phone}</span> • <span>{a.email}</span>
                                     </div>
                                 </div>
                                 <div className="flex gap-2">
                                     {!a.isDefault && (
                                         <button
                                             onClick={() => makeDefaultAdmin(a._id, a.userId)}
                                             className="px-3 py-1.5 text-xs font-medium text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-lg transition"
                                         >
                                             Set Default
                                         </button>
                                     )}
                                     <button
                                         onClick={() => deleteAddressAdmin(a._id)}
                                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                          title="Delete Address"
                                     >
                                        <Icons.Trash className="w-4 h-4" />
                                     </button>
                                 </div>
                             </div>
                         ))}
                     </div>
                 </div>
            )}

            {/* Messages Tab */}
            {activeTab === "messages" && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="font-serif text-xl text-gray-900">Contact Messages</h2>
                  <div className="flex gap-3">
                    <select
                      value={messageStatusFilter}
                      onChange={(e) => setMessageStatusFilter(e.target.value)}
                      className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none"
                    >
                      <option value="all">All Status</option>
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                    <input
                      value={messageQuery}
                      onChange={(e) => setMessageQuery(e.target.value)}
                      placeholder="Search messages..."
                      className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none w-full sm:w-64"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  {messages
                    .filter((m) => {
                      const matchesQuery = messageQuery === "" || 
                        m.name.toLowerCase().includes(messageQuery.toLowerCase()) ||
                        m.email.toLowerCase().includes(messageQuery.toLowerCase()) ||
                        m.subject.toLowerCase().includes(messageQuery.toLowerCase()) ||
                        m.message.toLowerCase().includes(messageQuery.toLowerCase());
                      const matchesStatus = messageStatusFilter === "all" || m.status === messageStatusFilter;
                      return matchesQuery && matchesStatus;
                    })
                    .map((msg) => (
                      <div key={msg._id} className="p-6 border-b border-gray-100 hover:bg-gray-50 transition">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-gray-900">{msg.name}</h3>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                msg.status === 'new' ? 'bg-blue-100 text-blue-700' :
                                msg.status === 'read' ? 'bg-gray-100 text-gray-700' :
                                msg.status === 'replied' ? 'bg-green-100 text-green-700' :
                                'bg-orange-100 text-orange-700'
                              }`}>
                                {msg.status.charAt(0).toUpperCase() + msg.status.slice(1)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Email:</span> {msg.email}
                              {msg.phone && <span className="ml-4"><span className="font-medium">Phone:</span> {msg.phone}</span>}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Subject:</span> {msg.subject}
                            </div>
                            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{msg.message}</p>
                            <div className="text-xs text-gray-400 mt-2">
                              {new Date(msg.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <div className="flex md:flex-col gap-2">
                            <select
                              value={msg.status}
                              onChange={async (e) => {
                                try {
                                  const token = localStorage.getItem("token");
                                  await fetch(`https://priyankas-collection.onrender.com/contact/${msg._id}/status`, {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                      Authorization: `Bearer ${token}`,
                                    },
                                    body: JSON.stringify({ status: e.target.value }),
                                  });
                                  setMessages(messages.map(m => m._id === msg._id ? {...m, status: e.target.value} : m));
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                              className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
                            >
                              <option value="new">New</option>
                              <option value="read">Read</option>
                              <option value="replied">Replied</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              onClick={async () => {
                                if (!window.confirm("Delete this message?")) return;
                                try {
                                  const token = localStorage.getItem("token");
                                  await fetch(`https://priyankas-collection.onrender.com/contact/${msg._id}`, {
                                    method: "DELETE",
                                    headers: { Authorization: `Bearer ${token}` },
                                  });
                                  setMessages(messages.filter(m => m._id !== msg._id));
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete Message"
                            >
                              <Icons.Trash className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  {messages.filter((m) => {
                    const matchesQuery = messageQuery === "" || 
                      m.name.toLowerCase().includes(messageQuery.toLowerCase()) ||
                      m.email.toLowerCase().includes(messageQuery.toLowerCase()) ||
                      m.subject.toLowerCase().includes(messageQuery.toLowerCase()) ||
                      m.message.toLowerCase().includes(messageQuery.toLowerCase());
                    const matchesStatus = messageStatusFilter === "all" || m.status === messageStatusFilter;
                    return matchesQuery && matchesStatus;
                  }).length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                      <Icons.Mail className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No messages found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </AdminLayout>
  );
}

function StatCard({ title, value, icon: Icon, color = "pink" }) {
  const colors = {
      pink: "bg-pink-50 text-pink-600",
      blue: "bg-blue-50 text-blue-600",
      green: "bg-green-50 text-green-600",
      orange: "bg-orange-50 text-orange-600",
  }
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 flex flex-col items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-xl ${colors[color] || colors.pink}`}>
        {Icon ? <Icon className="w-6 h-6" /> : <div className="w-6 h-6" />}
      </div>
      <div>
          <div className="text-sm font-medium text-gray-500">{title}</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
      </div>
    </div>
  );
}
