"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Check, 
  ShoppingBag, 
  MapPin, 
  CreditCard, 
  Calendar, 
  Truck, 
  Clock, 
  ArrowRight, 
  Package, 
  Receipt,
  FileText,
  HelpCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import Link from "next/link";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  images: string[] | null;
}

interface OrderItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
  selected_attributes: Record<string, any> | null;
}

interface Order {
  id: number;
  total_amount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "returned" | "return_requested";
  payment_status: "paid" | "unpaid";
  payment_method: string;
  transaction_id: string;
  shipping_address: string;
  notes: string | null;
  created_at: string;
  items: OrderItem[];
}

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError("No order identifier was found. Please check your order history.");
      setLoading(false);
      return;
    }

    const fetchOrderDetails = async () => {
      try {
        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data);
      } catch (err: any) {
        console.error("Error fetching order details:", err);
        setError(
          err.response?.data?.message || 
          "Failed to load order details. Please verify your internet connection and authentication."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <Loader2 className="animate-spin text-primary mb-6" size={48} />
        <h2 className="font-brand-header text-xl font-black uppercase tracking-wider text-foreground">
          Retrieving Receipt Details
        </h2>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
          Verifying payment transactions and compiling your luxury item logistics dispatch data...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
          <AlertCircle className="text-destructive" size={32} />
        </div>
        <h2 className="font-brand-header text-xl font-black uppercase tracking-wider text-foreground">
          Order Loading Failed
        </h2>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mb-8">
          {error || "We could not find details for this order. It might belong to another user session or does not exist."}
        </p>
        <div className="flex flex-col gap-4 w-full">
          <Link href="/dashboard" className="luxury-btn-primary py-3.5 text-xs text-center w-full uppercase tracking-widest">
            Go To Dashboard
          </Link>
          <Link href="/shop" className="luxury-btn-secondary py-3.5 text-xs text-center w-full uppercase tracking-widest">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Parse shipping address info (format is fullAddress as name\naddress\ncity, zip\ncountry\nPhone: phone)
  const addressLines = order.shipping_address.split("\n");
  const customerName = addressLines[0] || "Valued Customer";
  const streetAddress = addressLines[1] || "";
  const cityZipCountry = addressLines[2] || "";
  const countryLine = addressLines[3] || "";
  const phoneLine = addressLines[4] || "";

  // Dynamic values helper
  const isPaid = order.payment_status === "paid";
  const formattedDate = new Date(order.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Calculate items subtotal and discount percentage
  const itemsSubtotal = order.items.reduce((acc, item) => {
    return acc + (item.price * item.quantity);
  }, 0);

  // If order total is less than subtotal, check if there's a difference
  const discountAmount = Math.max(0, itemsSubtotal - order.total_amount);

  // Status index mapping
  const statusSteps = [
    { label: "Confirmed", status: "pending", desc: "Order placement validated" },
    { label: "Processing", status: "processing", desc: "Assembling in studio" },
    { label: "Dispatched", status: "shipped", desc: "Handed to premium courier" },
    { label: "Delivered", status: "delivered", desc: "Signature received" }
  ];

  let activeIndex = 0;
  if (order.status === "processing") activeIndex = 1;
  if (order.status === "shipped") activeIndex = 2;
  if (order.status === "delivered") activeIndex = 3;
  if (order.status === "cancelled") activeIndex = -1;

  // Custom animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-10">
      
      {/* Visual Header & Success Confirmation */}
      <div className="text-center space-y-6">
        
        {/* Animated Circle Checkmark */}
        <div className="flex justify-center">
          <div className="relative">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 150, damping: 15 }}
              className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-center shadow-lg shadow-emerald-500/10 relative z-10"
            >
              <motion.div
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="w-10 h-10 flex items-center justify-center text-emerald-600 dark:text-emerald-400"
              >
                <Check size={36} strokeWidth={3} />
              </motion.div>
            </motion.div>
            
            {/* Shimmer rings */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0.1, 0.4, 0], scale: [1, 1.4, 1.6] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-emerald-500 z-0"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0.1, 0.3, 0], scale: [1, 1.3, 1.5] }}
              transition={{ duration: 2, delay: 0.5, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-amber-500/30 z-0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="font-brand-header text-3xl md:text-5xl font-black tracking-widest uppercase">
            Order Confirmed
          </h1>
          <div className="open-fashion-divider">
            <div className="open-fashion-divider-diamond" />
          </div>
          <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
            Thank you for shopping with us, <span className="font-bold text-foreground">{customerName}</span>. Your bespoke transaction has been authorized, and logistics preparation has initiated.
          </p>
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        
        {/* Left Side: Order Progress & Logistical Details (7 columns) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Order Status & Progress Timeline */}
          <motion.div 
            variants={itemVariants}
            className="bg-white border border-border p-6 sm:p-8 rounded-none space-y-6"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-border/30 pb-4 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Order Reference</span>
                <p className="text-sm font-black tracking-wider text-foreground font-brand-header">
                  #OF-{String(order.id).padStart(6, "0")}
                </p>
              </div>

              <div className="space-y-1 sm:text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Placement Date</span>
                <p className="text-xs font-semibold text-foreground flex items-center gap-1.5 justify-end">
                  <Calendar size={12} className="text-primary" /> {formattedDate}
                </p>
              </div>
            </div>

            {/* Custom Interactive Timeline */}
            {order.status === "cancelled" ? (
              <div className="bg-destructive/10 border border-destructive/20 p-4 flex gap-3 items-center">
                <AlertCircle className="text-destructive shrink-0" size={20} />
                <div>
                  <h4 className="text-xs font-bold text-destructive uppercase tracking-wider">Transaction Cancelled</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    This order has been officially cancelled. Refund issues or stock returns are being handled.
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-2">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-6 flex items-center gap-2">
                  <Package size={14} className="text-primary" /> Shipment Tracking Progress
                </h3>

                {/* Desktop and Mobile progress track */}
                <div className="relative flex flex-col md:flex-row justify-between items-stretch md:items-center gap-6 md:gap-0 pt-2">
                  
                  {/* Line backdrop */}
                  <div className="absolute left-[15px] md:left-0 top-0 bottom-0 md:bottom-auto md:top-[16px] w-[2px] md:w-full md:h-[2px] bg-border/40 z-0" />
                  
                  {/* Active Line Fill */}
                  {activeIndex >= 0 && (
                    <motion.div 
                      initial={{ width: 0, height: 0 }}
                      animate={{ 
                        width: typeof window !== "undefined" && window.innerWidth >= 768 ? `${(activeIndex / 3) * 100}%` : "2px",
                        height: typeof window !== "undefined" && window.innerWidth < 768 ? `${(activeIndex / 3) * 100}%` : "2px"
                      }}
                      transition={{ duration: 1, ease: "easeInOut" }}
                      className="absolute left-[15px] md:left-0 top-0 md:top-[16px] bg-primary z-0"
                    />
                  )}

                  {statusSteps.map((step, idx) => {
                    const isCompleted = idx <= activeIndex;
                    const isActive = idx === activeIndex;

                    return (
                      <div 
                        key={step.status} 
                        className="relative z-10 flex md:flex-col items-center md:text-center gap-4 md:gap-3 flex-1"
                      >
                        {/* Dot */}
                        <motion.div
                          animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                            isCompleted 
                              ? "bg-primary border-primary text-white shadow-md shadow-primary/20" 
                              : "bg-white border-border/80 text-muted-foreground"
                          }`}
                        >
                          {isCompleted ? (
                            <Check size={14} strokeWidth={3} />
                          ) : (
                            <span className="text-[10px] font-bold">{idx + 1}</span>
                          )}
                        </motion.div>

                        {/* Labels */}
                        <div className="space-y-0.5 text-left md:text-center">
                          <h4 className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-primary" : "text-foreground"}`}>
                            {step.label}
                          </h4>
                          <p className="text-[9px] text-muted-foreground max-w-[130px] line-clamp-2 md:mx-auto">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* Delivery & Logistics Dispatch Destination */}
          <motion.div 
            variants={itemVariants}
            className="bg-white border border-border p-6 sm:p-8 rounded-none space-y-6"
          >
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <MapPin size={16} className="text-primary" /> Delivery & Logistics Destination
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Recipient Identity</span>
                  <p className="font-black text-foreground">{customerName}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Contact Registry</span>
                  <p className="font-semibold text-foreground">{phoneLine.replace("Phone: ", "") || "N/A"}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Dispatch Destination</span>
                  <p className="font-semibold text-foreground leading-relaxed">
                    {streetAddress}<br />
                    {cityZipCountry}<br />
                    {countryLine}
                  </p>
                </div>
              </div>

            </div>
          </motion.div>

          {/* Transactional Integrity and Verification */}
          <motion.div 
            variants={itemVariants}
            className="bg-white border border-border p-6 sm:p-8 rounded-none space-y-6"
          >
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-primary" /> Transaction Status & Verification
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Payment Engine</span>
                <p className="font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={12} className="text-primary" />
                  {order.payment_method === "card" && "Credit/Debit Card"}
                  {order.payment_method === "upi" && "Instant UPI Transfer"}
                  {order.payment_method === "netbanking" && "Structured NetBanking"}
                  {order.payment_method === "cod" && "Cash On Delivery"}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Settlement Status</span>
                <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-0.5 rounded-none border uppercase ${
                  isPaid 
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50" 
                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50"
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? "bg-emerald-600 dark:bg-emerald-400" : "bg-amber-600 dark:bg-amber-400"}`} />
                  {order.payment_status}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Logistics Identifier</span>
                <p className="font-semibold text-foreground select-all uppercase">
                  {order.transaction_id || "PENDING-LOGISTICS"}
                </p>
              </div>

            </div>

            {order.notes && (
              <div className="bg-secondary/20 p-4 border border-border/40 space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                  <FileText size={10} /> Client Transaction Registry Log
                </span>
                <p className="text-[11px] leading-relaxed text-foreground/80 italic whitespace-pre-line">
                  {order.notes}
                </p>
              </div>
            )}
          </motion.div>

        </div>

        {/* Right Side: Luxury Invoice Receipt Breakdown (5 columns) */}
        <div className="lg:col-span-5 space-y-8">
          
          <motion.div 
            variants={itemVariants}
            className="bg-white border border-border p-6 sm:p-8 rounded-none space-y-6"
          >
            <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
              <Receipt size={16} className="text-primary" /> Invoice Summary
            </h2>

            {/* List of products purchased */}
            <div className="divide-y divide-border/30 max-h-[360px] overflow-y-auto pr-1 space-y-4 pt-1">
              {order.items.map((item) => {
                const finalPrice = parseFloat(String(item.price));
                const itemTotal = finalPrice * item.quantity;
                const productImage = item.product.images?.[0] || "/images/headphones.png";

                return (
                  <div key={item.id} className="flex gap-4 items-center justify-between pt-4 first:pt-0">
                    <div className="flex gap-3 items-center">
                      
                      {/* Product Thumbnail */}
                      <div className="w-12 h-16 bg-secondary border border-border/40 overflow-hidden shrink-0">
                        <img 
                          src={productImage} 
                          alt={item.product.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-foreground line-clamp-1 w-36 sm:w-48">
                          {item.product.name}
                        </h4>
                        <p className="text-[10px] text-muted-foreground font-semibold">
                          Qty: {item.quantity} × ${finalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>

                        {/* Selected variant details */}
                        {item.selected_attributes && Object.keys(item.selected_attributes).length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {Object.entries(item.selected_attributes).map(([key, val]) => (
                              <span key={key} className="bg-secondary/40 text-[8px] font-bold text-muted-foreground uppercase px-1 py-0.2 border border-border/40">
                                {key}: {String(val)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>

                    <div className="text-right">
                      <p className="text-xs font-black text-foreground">
                        ${itemTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Financial Ledger totals */}
            <div className="border-t border-border/40 pt-4 space-y-3 text-xs">
              
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Ledger Subtotal</span>
                <span className="font-semibold text-foreground">
                  ${itemsSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-primary">
                  <span>Dynamic Coupon Discount</span>
                  <span className="font-bold">
                    -${discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-muted-foreground">
                <span>Premium Studio Logistics / Dispatch</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase text-[10px] tracking-wider">
                  Complimentary
                </span>
              </div>

              <div className="border-t border-border/30 pt-3 flex justify-between items-center text-sm">
                <span className="font-brand-header font-black tracking-widest text-foreground">Grand Invoice Total</span>
                <span className="font-black text-foreground text-base">
                  ${parseFloat(String(order.total_amount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

            </div>
          </motion.div>

          {/* CTA & Post-Transaction Navigation */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col gap-4"
          >
            <Link 
              href="/shop" 
              className="luxury-btn-primary w-full text-center flex items-center justify-center gap-2 group"
            >
              Continue Shopping Collection 
              <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
            </Link>

            <Link 
              href="/dashboard" 
              className="luxury-btn-secondary w-full text-center"
            >
              View Order History Archive
            </Link>

            {/* Premium service guarantee banner */}
            <div className="border border-border/40 p-4 text-center bg-secondary/10 flex flex-col items-center justify-center gap-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-1 justify-center">
                <HelpCircle size={10} /> Client Care concierge
              </span>
              <p className="text-[9px] text-muted-foreground leading-relaxed max-w-xs">
                Need adjustments to size, attributes, or delivery coordinates? Dial concierge or email support immediately citing your reference #OF-{String(order.id).padStart(6, "0")}.
              </p>
            </div>
          </motion.div>

        </div>

      </motion.div>
    </div>
  );
}

function SuccessLoading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <Loader2 className="animate-spin text-primary mb-6" size={48} />
      <h2 className="font-brand-header text-xl font-black uppercase tracking-wider text-foreground">
        Initializing Secure Connection
      </h2>
      <div className="open-fashion-divider">
        <div className="open-fashion-divider-diamond" />
      </div>
      <p className="text-xs text-muted-foreground max-w-sm leading-relaxed animate-pulse">
        Establishing highly encrypted handshake protocols with logistics database records...
      </p>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<SuccessLoading />}>
      <SuccessContent />
    </Suspense>
  );
}
