"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { motion, AnimatePresence } from "framer-motion";
import { User, ShoppingBag, MapPin, Loader2, LogOut, Bell, Edit3, Plus, Trash2, CreditCard, Eye, EyeOff, RotateCcw, X, CheckCircle, AlertCircle, Info, Star } from "lucide-react";
import api from "@/lib/axios";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const { user, isAuthenticated, logout, fetchUser } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");

  // Orders history state
  const [orders, setOrders] = useState<any[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Points history state
  const [pointsHistory, setPointsHistory] = useState<any[]>([]);
  const [isPointsLoading, setIsPointsLoading] = useState(false);

  // Return request modal state
  const [returnModal, setReturnModal] = useState<{ orderId: number; orderNum: string } | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [returnReasonOther, setReturnReasonOther] = useState("");
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);

  // Saved payment cards state
  const [savedCards, setSavedCards] = useState<any[]>([]);

  // Address book state
  const [addresses, setAddresses] = useState<any[]>([]);
  const [isAddressesLoading, setIsAddressesLoading] = useState(false);
  const [newAddress, setNewAddress] = useState({ street: "", city: "", zip: "", country: "United States" });
  const [editingAddr, setEditingAddr] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cards = JSON.parse(localStorage.getItem("saved_cards") || "[]");
      setSavedCards(cards);
    }
  }, []);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  // Profile edit state
  const [profileName, setProfileName] = useState("");
  const [profilePassword, setProfilePassword] = useState("");
  const [profilePasswordConfirm, setProfilePasswordConfirm] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [showProfilePasswordConfirm, setShowProfilePasswordConfirm] = useState(false);

  // Auth protection check
  useEffect(() => {
    const checkAuth = setTimeout(() => {
      const state = useAuthStore.getState();
      if (!state.token) {
        toast.error("Please sign in to access your dashboard.");
        router.push("/login");
      } else if (!state.user) {
        state.fetchUser().catch(() => {
          toast.error("Session expired. Please sign in again.");
          router.push("/login");
        });
      }
    }, 1000);
    return () => clearTimeout(checkAuth);
  }, [router]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
    }
  }, [user]);

  // Fetch addresses
  const fetchAddresses = async () => {
    if (!useAuthStore.getState().token) return;
    try {
      setIsAddressesLoading(true);
      const response = await api.get("/addresses");
      setAddresses(response.data);
    } catch (err) {
      console.error("Failed to load addresses from API", err);
    } finally {
      setIsAddressesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "addresses") {
      fetchAddresses();
    }
  }, [activeTab]);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!useAuthStore.getState().token) return;
    try {
      setIsNotificationsLoading(true);
      const response = await api.get("/notifications");
      const notifs = response.data || [];
      setNotifications(notifs);
      setUnreadCount(notifs.filter((n: any) => !n.is_read).length);
    } catch (err) {
      console.error("Failed to load notifications", err);
      setNotifications([]);
    } finally {
      setIsNotificationsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "notifications") {
      fetchNotifications();
    }
  }, [activeTab]);

  // Fetch points history
  const fetchPointsHistory = async () => {
    if (!useAuthStore.getState().token) return;
    try {
      setIsPointsLoading(true);
      const response = await api.get("/reward-points");
      setPointsHistory(response.data.history?.data || []);
    } catch (err) {
      console.error("Failed to load points history", err);
    } finally {
      setIsPointsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "points") {
      fetchPointsHistory();
    }
  }, [activeTab]);

  // Fetch unread count on mount
  useEffect(() => {
    const loadUnread = async () => {
      try {
        const response = await api.get("/notifications");
        const notifs = response.data || [];
        setUnreadCount(notifs.filter((n: any) => !n.is_read).length);
      } catch (err) { /* silent */ }
    };
    if (useAuthStore.getState().token) loadUnread();
  }, []);

  const handleMarkNotificationRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(
        notifications.filter(n => !n.is_read).map(n => api.patch(`/notifications/${n.id}/read`))
      );
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark all as read");
    }
  };

  // Fetch orders from Laravel API
  useEffect(() => {
    const fetchOrders = async () => {
      if (!useAuthStore.getState().token) return;
      try {
        setIsOrdersLoading(true);
        const response = await api.get("/orders");
        setOrders(response.data.data || response.data || []);
      } catch (err) {
        console.error("Failed to load orders history", err);
      } finally {
        setIsOrdersLoading(false);
      }
    };
    fetchOrders();
  }, [activeTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return toast.error("Name cannot be empty");

    try {
      const payload: any = {
        name: profileName,
        email: user?.email
      };

      if (profilePassword) {
        if (profilePassword !== profilePasswordConfirm) {
          return toast.error("Passwords do not match");
        }
        if (profilePassword.length < 8) {
          return toast.error("Password must be at least 8 characters");
        }
        payload.password = profilePassword;
        payload.password_confirmation = profilePasswordConfirm;
      }

      await api.put("/user/profile", payload);
      toast.success("Profile details updated successfully!");
      setProfilePassword("");
      setProfilePasswordConfirm("");
      await fetchUser();
      setIsEditingProfile(false);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to update profile details.");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.street || !newAddress.city || !newAddress.zip) {
      return toast.error("Please complete all address fields");
    }
    try {
      await api.post("/addresses", {
        type: "shipping",
        street_address: newAddress.street,
        city: newAddress.city,
        zip: newAddress.zip,
        country: newAddress.country,
        is_default: addresses.length === 0
      });
      toast.success("Address saved to database successfully!");
      fetchAddresses();
      setNewAddress({ street: "", city: "", zip: "", country: "United States" });
      setIsAddingAddress(false);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to save address to database.");
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await api.delete(`/addresses/${id}`);
      toast.success("Address removed successfully");
      fetchAddresses();
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove address from database.");
    }
  };

  const handleEditAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddr.street_address || !editingAddr.city || !editingAddr.zip) {
      return toast.error("Please complete all address fields");
    }
    try {
      await api.put(`/addresses/${editingAddr.id}`, {
        type: editingAddr.type || "shipping",
        street_address: editingAddr.street_address,
        city: editingAddr.city,
        zip: editingAddr.zip,
        country: editingAddr.country,
        phone: editingAddr.phone || ""
      });
      toast.success("Address updated successfully!");
      fetchAddresses();
      setEditingAddr(null);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to update address.");
    }
  };

  const handleDeleteCard = (id: number) => {
    const updated = savedCards.filter((card) => card.id !== id);
    setSavedCards(updated);
    localStorage.setItem("saved_cards", JSON.stringify(updated));
    toast.success("Payment method deleted");
  };

  const handleLogoutClick = () => {
    logout();
    toast.success("Logged out successfully");
    router.push("/login");
  };

  // Return request submission
  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModal) return;
    const finalReason = returnReason === "Other" ? returnReasonOther : returnReason;
    if (!finalReason.trim()) return toast.error("Please provide a return reason.");

    setIsSubmittingReturn(true);
    try {
      await api.post(`/orders/${returnModal.orderId}/return`, { reason: finalReason });
      toast.success(`Return request submitted for Order #${returnModal.orderNum}. We'll review it shortly.`);
      setReturnModal(null);
      setReturnReason("");
      setReturnReasonOther("");
      // Refresh orders
      const response = await api.get("/orders");
      setOrders(response.data.data || response.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit return request.");
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const tabs = [
    { id: "profile", name: "My Profile", icon: <User size={16} /> },
    { id: "orders", name: "Order History", icon: <ShoppingBag size={16} /> },
    { id: "addresses", name: "Address Book", icon: <MapPin size={16} /> },
    { id: "payments", name: "Saved Payments", icon: <CreditCard size={16} /> },
    { id: "points", name: "Reward Points", icon: <Star size={16} /> },
    {
      id: "notifications",
      name: "Notifications",
      icon: (
        <span className="relative">
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-500 text-white text-[7px] font-extrabold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </span>
      )
    },
  ];

  const returnReasons = [
    "Item arrived damaged",
    "Wrong item received",
    "Item doesn't match description",
    "Changed my mind",
    "Size/fit issue",
    "Quality not as expected",
    "Other"
  ];

  const notifTypeIcon: Record<string, React.ReactNode> = {
    success: <CheckCircle size={14} className="text-green-500 shrink-0" />,
    error: <AlertCircle size={14} className="text-red-500 shrink-0" />,
    warning: <AlertCircle size={14} className="text-amber-500 shrink-0" />,
    info: <Info size={14} className="text-blue-500 shrink-0" />,
  };

  const statusBadgeClass: Record<string, string> = {
    delivered: "bg-green-100 text-green-700",
    shipped: "bg-blue-100 text-blue-700",
    cancelled: "bg-red-100 text-red-700",
    return_requested: "bg-orange-100 text-orange-700",
    returned: "bg-purple-100 text-purple-700",
    refunded: "bg-teal-100 text-teal-700",
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-10">
      {/* Return Request Modal */}
      <AnimatePresence>
        {returnModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md p-8 shadow-2xl rounded-none"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-brand-header text-sm font-bold tracking-widest uppercase text-foreground flex items-center gap-2">
                    <RotateCcw size={16} className="text-primary" /> Request Return
                  </h3>
                  <p className="text-[10px] text-muted-foreground mt-1">Order #{returnModal.orderNum}</p>
                </div>
                <button
                  onClick={() => { setReturnModal(null); setReturnReason(""); setReturnReasonOther(""); }}
                  className="p-1.5 hover:bg-secondary rounded-none transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmitReturn} className="space-y-4">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Select Return Reason *</p>
                  <div className="space-y-2">
                    {returnReasons.map((reason) => (
                      <label
                        key={reason}
                        className={`flex items-center gap-3 p-3 border cursor-pointer transition-all ${
                          returnReason === reason
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-border/80 hover:bg-secondary/20"
                        }`}
                      >
                        <input
                          type="radio"
                          name="returnReason"
                          value={reason}
                          checked={returnReason === reason}
                          onChange={(e) => setReturnReason(e.target.value)}
                          className="accent-primary"
                        />
                        <span className="text-xs font-semibold text-foreground">{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {returnReason === "Other" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-1"
                  >
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Describe Your Reason *</label>
                    <textarea
                      value={returnReasonOther}
                      onChange={(e) => setReturnReasonOther(e.target.value)}
                      placeholder="Please provide details about why you want to return..."
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors h-24 resize-none"
                      required
                    />
                  </motion.div>
                )}

                <div className="bg-amber-50 border border-amber-200 p-3 text-[10px] text-amber-700 font-semibold leading-relaxed">
                  ⚠️ Return requests are reviewed within 2-3 business days. Stock will be replenished upon approval.
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setReturnModal(null); setReturnReason(""); }}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest hover:bg-secondary/20 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReturn || !returnReason}
                    className="flex-1 luxury-btn-primary py-3 text-[10px] disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {isSubmittingReturn ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                    Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Address Modal */}
      <AnimatePresence>
        {editingAddr && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-md p-8 shadow-2xl rounded-none text-left"
            >
              <div className="flex items-center justify-between mb-6 border-b border-border/30 pb-3">
                <h3 className="font-brand-header text-xs tracking-widest font-bold uppercase text-foreground">
                  Edit Address Details
                </h3>
                <button
                  onClick={() => setEditingAddr(null)}
                  className="p-1.5 hover:bg-secondary rounded-none transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleEditAddressSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Address Type</label>
                  <select
                    value={editingAddr.type}
                    onChange={(e) => setEditingAddr({ ...editingAddr, type: e.target.value })}
                    className="w-full bg-secondary/30 border border-border/80 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary text-foreground rounded-none cursor-pointer"
                  >
                    <option value="shipping">Shipping Address</option>
                    <option value="billing">Billing Address</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Street Address *</label>
                  <input
                    type="text"
                    value={editingAddr.street_address || ""}
                    onChange={(e) => setEditingAddr({ ...editingAddr, street_address: e.target.value })}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">City *</label>
                    <input
                      type="text"
                      value={editingAddr.city || ""}
                      onChange={(e) => setEditingAddr({ ...editingAddr, city: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">ZIP / Postal Code *</label>
                    <input
                      type="text"
                      value={editingAddr.zip || ""}
                      onChange={(e) => setEditingAddr({ ...editingAddr, zip: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Country</label>
                    <select
                      value={editingAddr.country || "United States"}
                      onChange={(e) => setEditingAddr({ ...editingAddr, country: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary text-foreground rounded-none cursor-pointer"
                    >
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="India">India</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Phone Number</label>
                    <input
                      type="text"
                      value={editingAddr.phone || ""}
                      onChange={(e) => setEditingAddr({ ...editingAddr, phone: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingAddr(null)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors bg-transparent cursor-pointer rounded-none"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 luxury-btn-primary py-3 text-[10px]"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-border pb-6 gap-4">
        <div>
          <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
            MY DASHBOARD
          </h1>
          <p className="text-xs text-muted-foreground mt-2">
            Welcome back, <span className="font-bold text-foreground">{user.name}</span>. Manage your invoices, settings, and addresses.
          </p>
        </div>
      </div>

      {/* Grid: Navigation & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left column: tabs */}
        <div className="lg:col-span-3 bg-white border border-border flex flex-col">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left font-brand-header text-xs tracking-wider uppercase py-4 px-5 border-b border-border/60 hover:bg-secondary/40 transition-colors flex items-center gap-3 font-semibold ${
                activeTab === tab.id ? "text-primary border-l-4 border-l-primary bg-secondary/20" : "text-muted-foreground"
              }`}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Right column: Tab Content */}
        <div className="lg:col-span-9 bg-white border border-border p-8 min-h-[400px] shadow-sm">

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3">
                Profile Settings
              </h3>

              {!isEditingProfile ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Full Name</p>
                      <p className="text-xs font-bold text-foreground">{user.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Email Address</p>
                      <p className="text-xs font-bold text-foreground">{user.email}</p>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap gap-4">
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="luxury-btn-secondary py-2.5 px-6 text-xs"
                    >
                      Edit Profile <Edit3 size={14} />
                    </button>
                    <button
                      onClick={handleLogoutClick}
                      className="border border-red-200 bg-red-50/50 hover:bg-red-600 hover:text-white hover:border-red-600 text-red-600 dark:border-red-950/30 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-900 dark:hover:text-white py-2.5 px-6 text-xs flex items-center justify-center gap-2 font-bold transition-all uppercase tracking-widest font-brand-header"
                    >
                      <LogOut size={14} /> Log Out
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Full Name *</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Email Address (Read Only)</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full bg-secondary/20 border border-border/40 py-2.5 px-4 text-xs text-muted-foreground cursor-not-allowed"
                    />
                  </div>

                  <div className="pt-4 border-t border-border/30">
                    <p className="text-[10px] font-brand-header text-primary font-bold uppercase tracking-widest mb-4">Change Password (Optional)</p>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">New Password</label>
                        <div className="relative">
                          <input
                            type={showProfilePassword ? "text" : "password"}
                            value={profilePassword}
                            onChange={(e) => setProfilePassword(e.target.value)}
                            placeholder="Leave blank to keep current"
                            className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 pl-4 pr-12 text-xs focus:outline-none transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfilePassword(!showProfilePassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                          >
                            {showProfilePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Confirm New Password</label>
                        <div className="relative">
                          <input
                            type={showProfilePasswordConfirm ? "text" : "password"}
                            value={profilePasswordConfirm}
                            onChange={(e) => setProfilePasswordConfirm(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 pl-4 pr-12 text-xs focus:outline-none transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfilePasswordConfirm(!showProfilePasswordConfirm)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                          >
                            {showProfilePasswordConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-border/30 mt-4">
                    <button type="submit" className="luxury-btn-primary py-2.5 px-6 text-xs">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="luxury-btn-secondary py-2.5 px-6 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Orders History Tab */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3">
                Order History
              </h3>

              {isOrdersLoading ? (
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground py-10 justify-center">
                  <Loader2 className="animate-spin text-primary" size={18} />
                  <span>Loading order invoices...</span>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <ShoppingBag className="mx-auto text-muted-foreground" size={32} />
                  <p className="text-xs text-muted-foreground">You haven't placed any orders yet.</p>
                  <Link href="/shop" className="luxury-btn-primary py-2 px-6 text-xs mt-2 inline-block">
                    Shop Collections
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {(Array.isArray(orders) ? orders : []).map((order) => (
                    <div
                      key={order.id}
                      className="border border-border/80 p-5 rounded-none space-y-3 hover:border-primary/20 hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-border/20 pb-3 gap-2">
                        <div>
                          <p className="text-xs font-bold text-foreground uppercase tracking-wider">
                            Order #{order.order_number || order.id}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Placed on {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-none font-bold uppercase tracking-wider ${
                          statusBadgeClass[order.status] || "bg-yellow-100 text-yellow-700"
                        }`}>
                          {order.status === "return_requested" ? "Return Requested" : (order.status || "processing")}
                        </span>
                      </div>

                      {/* Summary details */}
                      <div className="flex justify-between items-center text-xs">
                        <div>
                          <p className="text-muted-foreground">
                            {order.items?.length || 1} items ordered
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Ship to: {order.shipping_address?.street || "Saved Address"}
                          </p>
                          {order.notes && order.notes.includes("Return Reason:") && (
                            <p className="text-[10px] text-orange-600 font-semibold mt-1">
                              {order.notes}
                            </p>
                          )}
                        </div>
                        <div className="text-right space-y-2">
                          <p className="font-extrabold text-sm text-primary">
                            ${parseFloat(order.total_amount || order.total).toFixed(2)}
                          </p>
                          {/* Return Request Button for delivered orders */}
                          {order.status === "delivered" && (
                            <button
                              onClick={() => setReturnModal({ orderId: order.id, orderNum: order.order_number || order.id })}
                              className="text-[9px] font-bold uppercase tracking-wider px-3 py-1.5 border border-orange-300 text-orange-600 hover:bg-orange-50 transition-colors flex items-center gap-1"
                            >
                              <RotateCcw size={10} /> Request Return
                            </button>
                          )}
                          {order.status !== "delivered" && order.status !== "return_requested" && order.status !== "returned" && order.status !== "refunded" && (
                            <Link
                              href={`/orders/${order.id}`}
                              className="text-[9px] font-bold uppercase tracking-wider text-primary hover:underline block"
                            >
                              View Details →
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Address Book Tab */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground">
                  Address Book
                </h3>
                {!isAddingAddress && (
                  <button
                    onClick={() => setIsAddingAddress(true)}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1 uppercase"
                  >
                    <Plus size={14} /> Add Address
                  </button>
                )}
              </div>

              {!isAddingAddress ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-border/80 p-5 rounded-none space-y-4 relative bg-secondary/10"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-none mb-2 inline-block">
                          {addr.type}
                        </span>
                        <h4 className="text-xs font-bold text-foreground">{user.name}</h4>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                          {addr.street_address || addr.street}, {addr.city}, {addr.zip}<br />
                          {addr.country}
                        </p>
                      </div>

                      <div className="flex gap-3 pt-2 border-t border-border/20">
                        <button
                          onClick={() => setEditingAddr(addr)}
                          className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1 uppercase"
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="text-[10px] font-bold text-destructive hover:underline flex items-center gap-1 uppercase"
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleAddAddress} className="space-y-4 max-w-md bg-secondary/20 p-6">
                  <h4 className="text-xs font-brand-header font-bold text-foreground uppercase tracking-wider mb-2">New Shipping Address</h4>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Street Address *</label>
                    <input
                      type="text"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      placeholder="124 Grand St"
                      className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">City *</label>
                      <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        placeholder="New York"
                        className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">ZIP / Postal Code *</label>
                      <input
                        type="text"
                        value={newAddress.zip}
                        onChange={(e) => setNewAddress({ ...newAddress, zip: e.target.value })}
                        placeholder="10013"
                        className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button type="submit" className="luxury-btn-primary py-2.5 px-6 text-xs uppercase tracking-wider">
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="luxury-btn-secondary py-2.5 px-6 text-xs uppercase tracking-wider"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Saved Payments Tab */}
          {activeTab === "payments" && (
            <div className="space-y-6">
              <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
                <CreditCard size={16} className="text-primary" /> Saved Payment Methods
              </h3>

              {savedCards.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border/80 p-8">
                  <CreditCard className="mx-auto text-muted-foreground mb-4 opacity-40" size={36} />
                  <p className="text-xs text-muted-foreground">No saved payment methods found.</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Cards will be saved securely when you check "Save card" during checkout.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {savedCards.map((card) => (
                    <div
                      key={card.id}
                      className="border border-border/85 bg-secondary/10 p-6 flex flex-col justify-between relative shadow-sm h-40"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[9px] uppercase tracking-widest font-extrabold text-primary">Credit Card</p>
                          <h4 className="font-bold text-foreground text-xs uppercase tracking-wider mt-1">{card.name}</h4>
                        </div>
                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                          title="Remove card"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="mt-auto space-y-2">
                        <p className="font-mono text-sm tracking-widest text-foreground font-semibold">
                          •••• •••• •••• {card.number.slice(-4)}
                        </p>
                        <div className="flex justify-between items-center text-[10px] uppercase font-bold text-muted-foreground">
                          <span>Expires</span>
                          <span>{card.expiry}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground flex items-center gap-2">
                  <Bell size={16} className="text-primary" /> Notifications
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-extrabold rounded-full px-1.5 py-0.5">
                      {unreadCount} new
                    </span>
                  )}
                </h3>
                {notifications.some(n => !n.is_read) && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-primary font-bold hover:underline uppercase tracking-wider"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {isNotificationsLoading ? (
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground py-10 justify-center">
                  <Loader2 className="animate-spin text-primary" size={18} />
                  <span>Loading notifications...</span>
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border/80 p-8">
                  <Bell className="mx-auto text-muted-foreground mb-4 opacity-40" size={36} />
                  <p className="text-xs text-muted-foreground font-semibold">You're all caught up!</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Notifications about your orders and account will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-start gap-4 p-4 border transition-all ${
                        !notif.is_read
                          ? "border-primary/20 bg-primary/5"
                          : "border-border/60 bg-white"
                      }`}
                    >
                      <div className="mt-0.5">
                        {notifTypeIcon[notif.type] || <Info size={14} className="text-blue-500 shrink-0" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold ${!notif.is_read ? "text-foreground" : "text-muted-foreground"}`}>
                          {notif.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                          {notif.message}
                        </p>
                        <p className="text-[9px] text-muted-foreground mt-1 uppercase tracking-wider">
                          {new Date(notif.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                        </p>
                      </div>
                      {!notif.is_read && (
                        <button
                          onClick={() => handleMarkNotificationRead(notif.id)}
                          className="shrink-0 text-[9px] uppercase font-bold text-primary hover:underline tracking-wider"
                        >
                          Mark Read
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Points Tab */}
          {activeTab === "points" && (
            <div className="space-y-6">
              <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
                <Star size={16} className="text-primary" /> Reward Points History
              </h3>

              <div className="bg-primary/5 border border-primary/20 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest">Available Points</p>
                  <p className="text-3xl font-extrabold text-foreground">{user.total_points || 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
                    Value: ${( (user.total_points || 0) * 0.01 ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-right sm:text-left text-xs text-muted-foreground leading-relaxed max-w-sm">
                  Earn 1 point for every $1 spent. Redeem points during checkout to get exclusive discounts on your next luxury purchase.
                </div>
              </div>

              {isPointsLoading ? (
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground py-10 justify-center">
                  <Loader2 className="animate-spin text-primary" size={18} />
                  <span>Loading history...</span>
                </div>
              ) : pointsHistory.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border/80 p-8">
                  <Star className="mx-auto text-muted-foreground mb-4 opacity-40" size={36} />
                  <p className="text-xs text-muted-foreground font-semibold">No points history found.</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Start shopping to earn reward points!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pointsHistory.map((point) => (
                    <div
                      key={point.id}
                      className="flex justify-between items-center p-4 border border-border/60 bg-white"
                    >
                      <div>
                        <p className="text-xs font-bold text-foreground">{point.description}</p>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-wider mt-1">
                          {new Date(point.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                        </p>
                      </div>
                      <div className={`text-sm font-extrabold ${point.type === 'earned' ? 'text-green-600' : 'text-orange-600'}`}>
                        {point.type === 'earned' ? '+' : ''}{point.points} pt
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
