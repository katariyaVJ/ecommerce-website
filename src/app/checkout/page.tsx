"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, CreditCard, ShoppingBag, Loader2, ArrowRight, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Link from "next/link";

function CheckoutContent() {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { isAuthenticated, fetchUser, user } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const appliedCode = searchParams.get("code") || "";
  const discountPercent = parseFloat(searchParams.get("discount") || "0");

  const [isLoading, setIsLoading] = useState(false);
  const [saveCard, setSaveCard] = useState(false);
  const [savedCards, setSavedCards] = useState<any[]>([]);
  const [differentBilling, setDifferentBilling] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentStep, setPaymentStep] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(false);

  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  useEffect(() => {
    const fetchAddresses = async () => {
      const token = localStorage.getItem("auth_token");
      if (token) {
        try {
          const res = await api.get('/addresses');
          setAddresses(res.data);
          const defaultAddr = res.data.find((a: any) => a.is_default) || res.data[0];
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
            setFormData(prev => ({
              ...prev,
              name: prev.name || defaultAddr.name || "",
              address: defaultAddr.street_address || "",
              city: defaultAddr.city || "",
              zip: defaultAddr.zip || "",
              country: defaultAddr.country || "United States",
              phone: defaultAddr.phone || "",
            }));
          }
        } catch (e) {
          console.error("Failed to fetch addresses", e);
        }
      }
    };
    fetchAddresses();
  }, [isAuthenticated]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
    country: "United States",
    payment_method: "card",
    notes: "",
    card_number: "4111 2222 3333 4444",
    card_expiry: "12/28",
    card_cvc: "123",
  });

  const [billingData, setBillingData] = useState({
    name: "",
    address: "",
    city: "",
    zip: "",
    country: "United States"
  });

  const handleBillingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBillingData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cards = JSON.parse(localStorage.getItem("saved_cards") || "[]");
      setSavedCards(cards);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      fetchUser();
    }
  }, []);

  // Pre-fill user data if authenticated
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
      }));
    }
  }, [user]);

  // If cart is empty, redirect to shop
  useEffect(() => {
    if (items.length === 0 && !isLoading) {
      toast.error("Your cart is empty!");
      router.push("/shop");
    }
  }, [items]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "card_number") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 16);
      const formatted = digitsOnly.match(/.{1,4}/g)?.join(" ") || digitsOnly;
      setFormData((prev) => ({ ...prev, card_number: formatted }));
    } else if (name === "card_expiry") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 4);
      let formatted = digitsOnly;
      if (digitsOnly.length > 2) {
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}`;
      }
      setFormData((prev) => ({ ...prev, card_expiry: formatted }));
    } else if (name === "card_cvc") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 4);
      setFormData((prev) => ({ ...prev, card_cvc: digitsOnly }));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleGuestCheckout = async () => {
    setIsLoading(true);
    try {
      const guestEmail = `guest_${Date.now()}@openfashion.com`;
      const guestPassword = "guestPassword123";
      const guestName = "Guest Customer";
      
      // Register guest account behind scenes
      await api.post("/register", {
        name: guestName,
        email: guestEmail,
        password: guestPassword,
        password_confirmation: guestPassword
      });
      
      // Login
      const login = useAuthStore.getState().login;
      await login({ email: guestEmail, password: guestPassword });
      
      toast.success("Proceeding as Guest!");
    } catch (err) {
      console.error("Guest registration failed", err);
      toast.error("Failed to initialize guest checkout session.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);

    if (formData.payment_method === "card") {
      setIsPaying(true);
      setPaymentStep(0);
      
      const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      
      try {
        await delay(1200);
        setPaymentStep(1);
        await delay(1200);
        setPaymentStep(2);
        await delay(1500);
        setPaymentStep(3);
        await delay(1000);
      } catch (err) {
        setIsPaying(false);
        setIsLoading(false);
        return toast.error("Card authorization failed. Please try again.");
      }
    }

    try {
      const emailToUse = isAuthenticated ? (user?.email || formData.email) : formData.email;
      const fullAddress = `${formData.name}\n${formData.address}\n${formData.city}, ${formData.zip}\n${formData.country}\nPhone: ${formData.phone}\nEmail: ${emailToUse}`;

      const orderPayload: any = {
        shipping_address: fullAddress,
        payment_method: formData.payment_method,
        notes: formData.notes,
        coupon_code: appliedCode,
        use_points: usePoints,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          selected_attributes: item.selected_attributes,
        })),
      };

      if (!isAuthenticated) {
        orderPayload.guest_name = formData.name;
        orderPayload.guest_email = formData.email;
        orderPayload.guest_phone = formData.phone;
      }

      const response = await api.post("/orders", orderPayload);
      const createdOrder = response.data.order;

      // Save address to profile if requested
      if (isAuthenticated && saveAddressToProfile) {
        try {
          await api.post("/addresses", {
            type: "shipping",
            street_address: formData.address,
            city: formData.city,
            zip: formData.zip,
            country: formData.country,
            phone: formData.phone,
            is_default: false
          });
        } catch (addrErr) {
          console.error("Failed to auto-save address to profile", addrErr);
        }
      }

      // Save card details locally if requested
      if (formData.payment_method === "card" && saveCard) {
        const currentCards = JSON.parse(localStorage.getItem("saved_cards") || "[]");
        const exists = currentCards.some((c: any) => c.number === formData.card_number);
        if (!exists) {
          const newCard = {
            id: Date.now(),
            number: formData.card_number,
            expiry: formData.card_expiry,
            cvc: formData.card_cvc,
            name: formData.name
          };
          localStorage.setItem("saved_cards", JSON.stringify([...currentCards, newCard]));
        }
      }

      toast.success("Order placed successfully!");
      clearCart();
      router.push(`/checkout/success?order_id=${createdOrder.id}`);

    } catch (error: any) {
      console.error("Checkout order placement failure", error);
      toast.error(error.response?.data?.message || "Order placement failed.");
    } finally {
      setIsPaying(false);
      setIsLoading(false);
    }
  };



  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-10">
      
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          SECURE CHECKOUT
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed mt-2">
          Verify your delivery destination and dispatch mock transaction parameters securely.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Panel: Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Shipping Form */}
          <div className="bg-white border border-border p-8 rounded-none space-y-6">
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <MapPin size={16} className="text-primary" /> Delivery Information
            </h2>

            {isAuthenticated && addresses.length > 0 && (
              <div className="space-y-3 pb-4 border-b border-border/40 text-left">
                <h3 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground">Select Saved Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <div 
                      key={addr.id}
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setFormData(prev => ({
                          ...prev,
                          address: addr.street_address || "",
                          city: addr.city || "",
                          zip: addr.zip || "",
                          country: addr.country || "United States",
                          phone: addr.phone || "",
                        }));
                        toast.success("Shipping address loaded!");
                      }}
                      className={`p-4 border transition-all cursor-pointer text-xs rounded-none relative ${
                        selectedAddressId === addr.id
                          ? "border-primary bg-secondary/15 font-bold"
                          : "border-border hover:bg-secondary/10"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-[10px] uppercase text-primary">{addr.type} Address</span>
                        {addr.is_default && (
                          <span className="text-[8px] font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-none font-bold uppercase">Default</span>
                        )}
                      </div>
                      <p className="text-muted-foreground leading-relaxed font-semibold">{addr.street_address}</p>
                      <p className="text-muted-foreground leading-relaxed font-semibold">{addr.city}, {addr.zip}</p>
                      <p className="text-muted-foreground leading-relaxed font-semibold">{addr.country}</p>
                      {addr.phone && <p className="text-muted-foreground font-mono text-[9px] mt-1 font-bold">Tel: {addr.phone}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="John Doe"
                  required
                />
              </div>

              {!isAuthenticated && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                    placeholder="john@example.com"
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="+1 (555) 000-0000"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Street Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                placeholder="123 Main Street, Apt 4B"
                required
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="New York"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">ZIP / Postal Code</label>
                <input
                  type="text"
                  name="zip"
                  value={formData.zip}
                  onChange={handleInputChange}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="10001"
                  required
                />
              </div>

              <div className="space-y-2 col-span-2 sm:col-span-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Country</label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:border-primary focus:outline-none text-xs font-semibold rounded-none cursor-pointer"
                >
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="India">India</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Delivery Notes (Optional)</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none resize-none"
                placeholder="Gate code 1234, leave at front door..."
              />
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="save_profile_address"
                  checked={saveAddressToProfile}
                  onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                  className="text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                />
                <label htmlFor="save_profile_address" className="text-[10px] font-bold uppercase tracking-wider text-foreground cursor-pointer select-none">
                  Save this address to my profile address book
                </label>
              </div>
            )}

            {/* Billing Address Toggle */}
            <div className="pt-4 border-t border-border/40 flex items-center gap-3">
              <input
                type="checkbox"
                id="billing_toggle"
                checked={differentBilling}
                onChange={(e) => setDifferentBilling(e.target.checked)}
                className="text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <label htmlFor="billing_toggle" className="text-[10px] font-bold uppercase tracking-wider text-foreground cursor-pointer select-none">
                Billing address is different from shipping address
              </label>
            </div>

            {/* Collapsible Billing Form fields */}
            {differentBilling && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4 pt-4 border-t border-border/40"
              >
                <h4 className="font-brand-header text-[10px] font-bold uppercase tracking-widest text-primary">
                  Billing Details
                </h4>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Billing Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={billingData.name}
                    onChange={handleBillingChange}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                    placeholder="John Doe"
                    required={differentBilling}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Street Address</label>
                  <input
                    type="text"
                    name="address"
                    value={billingData.address}
                    onChange={handleBillingChange}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                    placeholder="456 Oak Avenue, Apt 2C"
                    required={differentBilling}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">City</label>
                    <input
                      type="text"
                      name="city"
                      value={billingData.city}
                      onChange={handleBillingChange}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                      placeholder="Boston"
                      required={differentBilling}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">ZIP / Postal Code</label>
                    <input
                      type="text"
                      name="zip"
                      value={billingData.zip}
                      onChange={handleBillingChange}
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none transition-colors rounded-none"
                      placeholder="02108"
                      required={differentBilling}
                    />
                  </div>

                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Country</label>
                    <select
                      name="country"
                      value={billingData.country}
                      onChange={handleBillingChange}
                      className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:border-primary focus:outline-none text-xs font-semibold rounded-none cursor-pointer"
                    >
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="India">India</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Payment Details */}
          <div className="bg-white border border-border p-8 rounded-none space-y-6">
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-primary" /> Payment Method
            </h2>

            <div className="space-y-4">
              {/* Option 1: Card */}
              <div className="flex items-center gap-3 p-4 border border-border bg-white rounded-none">
                <input
                  type="radio"
                  id="pay_card"
                  name="payment_method"
                  value="card"
                  checked={formData.payment_method === "card"}
                  onChange={handleInputChange}
                  className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="pay_card" className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer text-foreground">
                  Credit or Debit Card <span className="text-[9px] font-normal text-muted-foreground lowercase italic">(Mock Processing)</span>
                </label>
              </div>

              {formData.payment_method === "card" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-5 bg-secondary/15 border border-border space-y-5 rounded-none"
                >
                  {/* Premium Credit Card Live Visualizer */}
                  <div className="perspective-1000 w-full flex justify-center mb-6">
                    <div
                      className={`relative w-full max-w-[340px] h-[200px] transition-transform duration-700 transform-style-3d cursor-pointer ${
                        isCardFlipped ? "rotate-y-180" : ""
                      }`}
                    >
                      <style dangerouslySetInnerHTML={{ __html: `
                        .perspective-1000 { perspective: 1000px; }
                        .transform-style-3d { transform-style: preserve-3d; }
                        .backface-hidden { backface-visibility: hidden; }
                        .rotate-y-180 { transform: rotateY(180deg); }
                      ` }} />

                      {/* Front Side */}
                      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black border border-neutral-700/60 p-6 flex flex-col justify-between shadow-lg text-white font-mono backface-hidden rounded-xl overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />
                        
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">SECURE PAYMENT</span>
                          {(() => {
                            const cleanNum = formData.card_number.replace(/\s?/g, "");
                            if (cleanNum.startsWith("4")) return <span className="font-extrabold text-blue-200 tracking-wider text-right uppercase">VISA</span>;
                            if (cleanNum.startsWith("5")) return <span className="font-extrabold text-red-300 tracking-wider text-right uppercase">MC</span>;
                            if (cleanNum.startsWith("3")) return <span className="font-extrabold text-green-300 tracking-wider text-right uppercase">AMEX</span>;
                            if (cleanNum.startsWith("6")) return <span className="font-extrabold text-yellow-300 tracking-wider text-right uppercase">DISCOVER</span>;
                            return <span className="font-extrabold text-zinc-400 tracking-wider text-right uppercase">CARD</span>;
                          })()}
                        </div>

                        <div className="w-10 h-7 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-md border border-yellow-200/50 shadow-inner flex flex-col justify-between p-1.5 opacity-85 mt-2">
                          <div className="h-0.5 w-full bg-yellow-900/30" />
                          <div className="h-0.5 w-full bg-yellow-900/30" />
                        </div>

                        <div className="text-base sm:text-lg font-bold tracking-widest text-center mt-2.5 bg-neutral-950/20 py-1 select-none text-neutral-100">
                          {formData.card_number || "•••• •••• •••• ••••"}
                        </div>

                        <div className="flex justify-between items-end mt-1 text-xs">
                          <div className="max-w-[170px]">
                            <span className="text-[8px] text-neutral-400 uppercase tracking-wider block">Cardholder</span>
                            <span className="truncate block font-bold text-neutral-200 uppercase tracking-widest text-[10px]">
                              {formData.name || "YOUR FULL NAME"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[8px] text-neutral-400 uppercase tracking-wider block text-right">Expires</span>
                            <span className="font-bold text-neutral-200 text-[10px]">{formData.card_expiry || "MM/YY"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Back Side */}
                      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black border border-neutral-700/60 flex flex-col justify-between shadow-lg text-white font-mono rotate-y-180 backface-hidden rounded-xl overflow-hidden">
                        <div className="w-full h-10 bg-black mt-6" />

                        <div className="px-6 flex items-center justify-between mt-2">
                          <div className="flex-1 h-8 bg-neutral-200/90 text-neutral-800 italic text-[11px] px-3 font-semibold flex items-center shadow-inner rounded-sm">
                            Authorized Signature
                          </div>
                          <div className="w-12 h-8 bg-amber-400 text-neutral-950 font-bold flex items-center justify-center text-xs tracking-wider border-l border-neutral-300">
                            {formData.card_cvc || "•••"}
                          </div>
                        </div>

                        <div className="p-6 text-[7px] text-neutral-400 leading-normal select-none uppercase tracking-wide">
                          This mock card remains property of Open Fashion secure transaction terminal. Unauthorized copy is strictly prohibited.
                        </div>
                      </div>
                    </div>
                  </div>

                  {savedCards.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Select Saved Card</label>
                      <select
                        onChange={(e) => {
                          const idx = parseInt(e.target.value);
                          if (!isNaN(idx)) {
                            const card = savedCards[idx];
                            setFormData((prev) => ({
                              ...prev,
                              card_number: card.number,
                              card_expiry: card.expiry,
                              card_cvc: card.cvc,
                            }));
                          }
                        }}
                        className="w-full bg-white border border-border/80 px-3 py-2 focus:border-primary focus:outline-none text-xs rounded-none cursor-pointer text-foreground font-semibold"
                      >
                        <option value="">-- Select a Saved Card --</option>
                        {savedCards.map((card, idx) => (
                          <option key={card.id} value={idx}>
                            {card.name}'s Card (•••• {card.number.slice(-4)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Card Number</label>
                    <input
                      type="text"
                      name="card_number"
                      value={formData.card_number}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none font-semibold font-mono"
                      placeholder="4111 2222 3333 4444"
                      required={formData.payment_method === "card"}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Expiry Date</label>
                      <input
                        type="text"
                        name="card_expiry"
                        value={formData.card_expiry}
                        onChange={handleInputChange}
                        className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none font-semibold font-mono"
                        placeholder="MM/YY"
                        required={formData.payment_method === "card"}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">CVC Code</label>
                      <input
                        type="text"
                        name="card_cvc"
                        value={formData.card_cvc}
                        onChange={handleInputChange}
                        onFocus={() => setIsCardFlipped(true)}
                        onBlur={() => setIsCardFlipped(false)}
                        className="w-full bg-white border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none font-semibold font-mono"
                        placeholder="123"
                        required={formData.payment_method === "card"}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="save_card_checkbox"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                      className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer rounded-none"
                    />
                    <label htmlFor="save_card_checkbox" className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground cursor-pointer">
                      Save this credit card for future checkouts
                    </label>
                  </div>
                </motion.div>
              )}

              {/* Option 2: UPI */}
              <div className="flex items-center gap-3 p-4 border border-border bg-white rounded-none">
                <input
                  type="radio"
                  id="pay_upi"
                  name="payment_method"
                  value="upi"
                  checked={formData.payment_method === "upi"}
                  onChange={handleInputChange}
                  className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="pay_upi" className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer text-foreground">
                  UPI Instant Transfer <span className="text-[9px] font-normal text-muted-foreground lowercase italic">(QR Scan Simulation)</span>
                </label>
              </div>

              {formData.payment_method === "upi" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-5 bg-secondary/15 border border-border flex flex-col items-center gap-4 rounded-none text-center"
                >
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Scan the Secure QR to complete payment</p>
                  <div className="w-36 h-36 bg-white border border-border flex items-center justify-center p-2 relative shadow-sm">
                    <svg className="w-full h-full text-black" viewBox="0 0 100 100" fill="currentColor">
                      <rect x="0" y="0" width="25" height="25" />
                      <rect x="5" y="5" width="15" height="15" fill="white" />
                      <rect x="9" y="9" width="7" height="7" />
                      
                      <rect x="75" y="0" width="25" height="25" />
                      <rect x="80" y="5" width="15" height="15" fill="white" />
                      <rect x="84" y="8" width="7" height="7" />

                      <rect x="0" y="75" width="25" height="25" />
                      <rect x="5" y="80" width="15" height="15" fill="white" />
                      <rect x="9" y="84" width="7" height="7" />

                      <rect x="35" y="35" width="30" height="30" />
                      <rect x="40" y="40" width="20" height="20" fill="white" />
                      <rect x="45" y="45" width="10" height="10" />

                      <rect x="30" y="5" width="8" height="15" />
                      <rect x="45" y="10" width="12" height="8" />
                      <rect x="65" y="15" width="5" height="18" />
                      <rect x="15" y="45" width="15" height="5" />
                      <rect x="10" y="60" width="8" height="10" />
                      <rect x="75" y="45" width="20" height="8" />
                      <rect x="85" y="65" width="12" height="5" />
                    </svg>
                  </div>
                  <div className="text-[10px] text-primary uppercase font-bold tracking-widest animate-pulse">
                    Waiting for secure transfer handshake...
                  </div>
                </motion.div>
              )}

              {/* Option 3: Net Banking */}
              <div className="flex items-center gap-3 p-4 border border-border bg-white rounded-none">
                <input
                  type="radio"
                  id="pay_net"
                  name="payment_method"
                  value="netbanking"
                  checked={formData.payment_method === "netbanking"}
                  onChange={handleInputChange}
                  className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="pay_net" className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer text-foreground">
                  Net Banking / Wallets <span className="text-[9px] font-normal text-muted-foreground lowercase italic">(Encrypted Banking Gateway)</span>
                </label>
              </div>

              {formData.payment_method === "netbanking" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-5 bg-secondary/15 border border-border space-y-4 rounded-none"
                >
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Select Your Bank</label>
                    <select
                      className="w-full bg-white border border-border/80 px-4 py-2.5 focus:border-primary focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                      defaultValue=""
                    >
                      <option value="" disabled>-- Select bank --</option>
                      <option value="chase">Chase Bank</option>
                      <option value="bofa">Bank of America</option>
                      <option value="wells">Wells Fargo</option>
                      <option value="citi">Citigroup</option>
                      <option value="hdfc">HDFC Bank</option>
                      <option value="sbi">State Bank of India</option>
                    </select>
                  </div>
                </motion.div>
              )}

              {/* Option 4: COD */}
              <div className="flex items-center gap-3 p-4 border border-border bg-white rounded-none">
                <input
                  type="radio"
                  id="pay_cod"
                  name="payment_method"
                  value="cod"
                  checked={formData.payment_method === "cod"}
                  onChange={handleInputChange}
                  className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="pay_cod" className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer text-foreground">
                  Cash On Delivery (COD) <span className="text-[9px] font-normal text-muted-foreground lowercase italic">(Verify at Doorstep)</span>
                </label>
              </div>

              {formData.payment_method === "cod" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-4 bg-secondary/15 border border-border rounded-none text-xs text-muted-foreground leading-relaxed"
                >
                  No advance payment required. You will pay our secure logistics dispatcher via card or cash upon doorstep receipt of your luxury parcel.
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-6 w-full">
          <div className="bg-white border border-border p-8 rounded-none space-y-6">
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <ShoppingBag size={16} className="text-primary" /> Order Summary
            </h2>

            {/* Items display */}
            <div className="max-h-60 overflow-y-auto space-y-4 pr-2 no-scrollbar">
              {items.map((item) => {
                const itemPrice = parseFloat(String(item.product.sale_price || item.product.price));
                return (
                  <div key={item.id} className="flex gap-4 justify-between items-center text-xs">
                    <div className="flex gap-3 items-center">
                      <div className="w-12 h-16 rounded-none overflow-hidden bg-secondary flex-shrink-0 border border-border/40">
                        <img
                          src={item.product.images?.[0] || "/images/headphones.png"}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground line-clamp-1 w-32">{item.product.name}</h4>
                        <p className="text-[9px] font-semibold text-primary uppercase mt-0.5 mb-0.5">
                          {item.product.user?.store_name || item.product.user?.name || "Official Store"}
                        </p>
                        <span className="text-[10px] text-muted-foreground">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-foreground">${(itemPrice * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                );
              })}
            </div>

            {/* Fee summary */}
            <div className="border-t border-border/30 pt-6 space-y-3 text-xs">
              <div className="flex justify-between items-center text-muted-foreground font-semibold">
                <span>Subtotal</span>
                <span className="text-foreground font-bold">${getTotalPrice().toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              {appliedCode && (
                <div className="flex justify-between items-center text-primary font-bold text-[10px] uppercase">
                  <span>Coupon ({appliedCode})</span>
                  <span>-${(getTotalPrice() * discountPercent).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {isAuthenticated && user && (user.total_points ?? 0) > 0 && (
                <div className="pt-2 pb-2 border-y border-border/30 my-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="use_points"
                      checked={usePoints}
                      onChange={(e) => setUsePoints(e.target.checked)}
                      className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                    />
                    <label htmlFor="use_points" className="text-[10px] font-bold uppercase tracking-wider text-foreground cursor-pointer flex-1">
                      Use Reward Points ({user.total_points ?? 0} available)
                    </label>
                    {usePoints && (
                      <span className="text-primary font-bold text-[10px] uppercase">
                        -${((user.total_points ?? 0) * 0.01).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center text-muted-foreground font-semibold">
                <span>Shipping</span>
                <span className="text-primary font-bold tracking-wider uppercase text-[10px]">FREE</span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground font-semibold">
                <span>Tax</span>
                <span className="text-foreground">$0.00</span>
              </div>
              <div className="flex justify-between items-center border-t border-border/80 pt-4 text-sm font-bold text-foreground">
                <span className="font-brand-header tracking-wider uppercase">Total Due</span>
                <span className="font-extrabold text-base text-primary">
                  ${Math.max(0, getTotalPrice() - (getTotalPrice() * discountPercent) - (usePoints ? (user?.total_points || 0) * 0.01 : 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Final checkout dispatch trigger */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none mt-2"
            >
              {isLoading ? <Loader2 className="animate-spin" size={16} /> : <>Complete Checkout <ArrowRight size={14} /></>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
