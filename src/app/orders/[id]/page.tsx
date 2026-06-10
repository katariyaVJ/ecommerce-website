"use client";

import React, { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Loader2, MapPin, ShieldCheck, CheckCircle2, XCircle, RotateCcw, FileText, Printer, Truck, Calendar, Download } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Order cancellation state variables
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Changed my mind");
  const [customReason, setCustomReason] = useState("");

  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState("Sizing mismatch");
  const [customReturnReason, setCustomReturnReason] = useState("");

  const handleCancelOrder = () => {
    setIsCancelModalOpen(true);
  };

  const submitCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = cancelReason === "Other" ? customReason : cancelReason;
    if (!finalReason.trim()) {
      toast.error("Please provide a reason for cancellation.");
      return;
    }

    setIsLoading(true);
    setIsCancelModalOpen(false);
    try {
      await api.patch(`/orders/${id}`, { 
        status: "cancelled",
        reason: finalReason
      });
      setOrder((prev: any) => ({ 
        ...prev, 
        status: "cancelled",
        notes: (prev.notes ? prev.notes + "\n" : "") + "Customer Cancellation Reason: " + finalReason
      }));
      toast.success("Order cancelled successfully.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to cancel order.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturnOrder = () => {
    setIsReturnModalOpen(true);
  };

  const submitReturnOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (returnReason === "Other" && !customReturnReason.trim()) {
      toast.error("Please specify your reason for return.");
      return;
    }
    toast.success("Return request received! Our Atelier representative will contact you in 24 hours.");
    setIsReturnModalOpen(false);
  };

  const handleDownloadInvoice = () => {
    window.print();
  };

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data);
      } catch (error) {
        console.error("Failed to load order details", error);
        toast.error("Order not found");
        router.push("/orders");
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrderDetails();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!order) return null;

  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border border-amber-500/25",
    processing: "bg-blue-500/10 text-blue-600 border border-blue-500/25",
    shipped: "bg-purple-500/10 text-purple-600 border border-purple-500/25",
    delivered: "bg-green-500/10 text-green-600 border border-green-500/25",
    cancelled: "bg-red-500/10 text-red-600 border border-red-500/25",
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8">
      {/* Back to Orders */}
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-xs font-brand-header tracking-widest text-muted-foreground hover:text-foreground mb-4 transition-colors w-fit font-bold uppercase"
      >
        <ChevronLeft size={14} /> Back to My Orders
      </Link>

      {/* Main Order Box */}
      <div className="bg-white border border-border p-8 md:p-10 rounded-none space-y-8 shadow-sm">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <span className="text-[10px] font-brand-header text-primary font-bold tracking-widest uppercase block mb-1">
              Order Receipt
            </span>
            <h1 className="font-brand-header text-2xl md:text-3xl font-extrabold tracking-wider leading-none uppercase text-foreground">
              Order #{order.id}
            </h1>
            <p className="text-xs text-muted-foreground mt-2 font-semibold">
              Placed on {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: "long" })}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] font-bold px-3.5 py-1 rounded-none uppercase tracking-widest ${statusColors[order.status] || "bg-secondary text-foreground"}`}>
              {order.status}
            </span>
            <span className="text-[10px] font-bold px-3.5 py-1 rounded-none bg-green-500/10 text-green-600 border border-green-500/20 uppercase tracking-widest">
              {order.payment_status}
            </span>
            <button
              onClick={handleDownloadInvoice}
              className="no-print bg-secondary/40 text-foreground hover:bg-black hover:text-white border border-border/80 px-3.5 py-1 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none flex items-center gap-1.5 cursor-pointer"
              title="Download print-friendly invoice invoice receipt"
            >
              <Printer size={12} /> Print Invoice
            </button>
          </div>
        </div>

        {/* Visual Stepper / Progress Tracking Bar */}
        {order.status === "cancelled" ? (
          <div className="bg-red-500/10 border border-red-500/30 p-4 text-[10px] font-bold text-red-600 uppercase tracking-wider flex items-center gap-3 rounded-none">
            <XCircle size={16} /> This order was cancelled. No further courier logistics are pending.
          </div>
        ) : (
          <div className="py-4 border-b border-border/30 no-print">
            <h3 className="font-brand-header text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Real-time Shipment Progress
            </h3>
            
            <div className="grid grid-cols-4 relative">
              {/* Stepper horizontal line */}
              <div className="absolute top-4 left-[12%] right-[12%] h-0.5 bg-secondary/80 -z-10">
                <div 
                  className="h-full bg-primary transition-all duration-500" 
                  style={{
                    width: 
                      order.status === "delivered" ? "100%" : 
                      order.status === "shipped" ? "66%" : 
                      order.status === "processing" ? "33%" : "0%"
                  }}
                />
              </div>

              {/* Step 1: Placed */}
              <div className="flex flex-col items-center text-center">
                <div className="w-8 h-8 rounded-full bg-primary text-white border border-primary flex items-center justify-center text-xs font-bold shadow-md">
                  <CheckCircle2 size={14} className="fill-primary" />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider mt-2 text-foreground">Order Confirmed</span>
              </div>

              {/* Step 2: Processing */}
              <div className="flex flex-col items-center text-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm transition-all duration-300 ${
                  ["processing", "shipped", "delivered"].includes(order.status)
                    ? "bg-primary text-white border border-primary" 
                    : "bg-secondary text-muted-foreground border border-border/60"
                }`}>
                  {["processing", "shipped", "delivered"].includes(order.status) ? (
                    <CheckCircle2 size={14} className="fill-primary" />
                  ) : (
                    <span>2</span>
                  )}
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 ${
                  ["processing", "shipped", "delivered"].includes(order.status) ? "text-foreground" : "text-muted-foreground"
                }`}>Atelier Assembly</span>
              </div>

              {/* Step 3: Dispatched */}
              <div className="flex flex-col items-center text-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm transition-all duration-300 ${
                  ["shipped", "delivered"].includes(order.status)
                    ? "bg-primary text-white border border-primary" 
                    : "bg-secondary text-muted-foreground border border-border/60"
                }`}>
                  {["shipped", "delivered"].includes(order.status) ? (
                    <CheckCircle2 size={14} className="fill-primary" />
                  ) : (
                    <Truck size={14} />
                  )}
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 ${
                  ["shipped", "delivered"].includes(order.status) ? "text-foreground" : "text-muted-foreground"
                }`}>In Transit</span>
              </div>

              {/* Step 4: Delivered */}
              <div className="flex flex-col items-center text-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm transition-all duration-300 ${
                  order.status === "delivered"
                    ? "bg-primary text-white border border-primary animate-pulse" 
                    : "bg-secondary text-muted-foreground border border-border/60"
                }`}>
                  {order.status === "delivered" ? (
                    <CheckCircle2 size={14} className="fill-primary" />
                  ) : (
                    <ShieldCheck size={14} />
                  )}
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider mt-2 ${
                  order.status === "delivered" ? "text-foreground" : "text-muted-foreground"
                }`}>Delivered</span>
              </div>

            </div>
          </div>
        )}

        {/* Real-time Courier Shipment Tracking Info Card */}
        {(order.status === "shipped" || order.status === "delivered") && order.tracking_number && (
          <div className="bg-primary/5 border border-primary/35 p-6 space-y-4 no-print rounded-none text-left">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <span className="text-[9px] font-brand-header text-primary font-bold tracking-widest uppercase block mb-1">
                  Active Courier Dispatch
                </span>
                <h3 className="font-brand-header text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
                  <Truck size={15} className="text-primary animate-pulse" /> Live Package Tracking
                </h3>
              </div>
              
              {/* Dynamic clickable tracking link */}
              {(() => {
                const carrier = order.shipping_carrier || "DHL Express";
                const tracking = order.tracking_number;
                let trackingUrl = "https://www.google.com/search?q=" + encodeURIComponent(carrier + " " + tracking);
                if (carrier.toLowerCase().includes("dhl")) {
                  trackingUrl = `https://www.dhl.com/en/express/tracking.html?AWB=${tracking}`;
                } else if (carrier.toLowerCase().includes("fedex")) {
                  trackingUrl = `https://www.fedex.com/fedextrack/?trknbr=${tracking}`;
                } else if (carrier.toLowerCase().includes("ups")) {
                  trackingUrl = `https://www.ups.com/track?loc=en_US&tracknum=${tracking}`;
                } else if (carrier.toLowerCase().includes("usps")) {
                  trackingUrl = `https://tools.usps.com/go/TrackConfirmAction?tLabels=${tracking}`;
                } else if (carrier.toLowerCase().includes("india post")) {
                  trackingUrl = `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx`;
                }
                
                return (
                  <a
                    href={trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="luxury-btn-primary py-2 px-5 text-[9px] text-center w-full sm:w-auto hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1.5"
                  >
                    Track Package Details &rarr;
                  </a>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-primary/20 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">Shipping Carrier</span>
                <span className="text-foreground font-extrabold uppercase">{order.shipping_carrier || "DHL Express"}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-muted-foreground uppercase tracking-wider block">Tracking / AWB Number</span>
                <div className="flex items-center gap-2">
                  <span className="text-foreground font-mono font-bold tracking-wider">{order.tracking_number}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(order.tracking_number);
                      toast.success("Tracking code copied to clipboard!");
                    }}
                    className="text-[8px] bg-white border border-border/80 px-2 py-0.5 font-bold uppercase tracking-wider hover:bg-secondary cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Shipping Address */}
          <div className="space-y-3 bg-secondary/15 p-6 border border-border/80 rounded-none">
            <h3 className="font-brand-header text-xs tracking-wider font-bold text-muted-foreground uppercase flex items-center gap-2">
              <MapPin size={14} className="text-primary" /> Shipping Details
            </h3>
            <p className="text-xs leading-relaxed whitespace-pre-line text-foreground/80 font-bold">
              {order.shipping_address}
            </p>
          </div>

          {/* Payment & Transaction Info */}
          <div className="space-y-3 bg-secondary/15 p-6 border border-border/80 rounded-none flex flex-col justify-between">
            <div>
              <h3 className="font-brand-header text-xs tracking-wider font-bold text-muted-foreground uppercase flex items-center gap-2 mb-2">
                <ShieldCheck size={14} className="text-primary" /> Payment Method
              </h3>
              <p className="text-xs font-bold capitalize text-foreground">
                {order.payment_method}
              </p>
            </div>
            <div className="pt-4 border-t border-border/40 mt-4 text-[10px]">
              <span className="text-muted-foreground font-bold uppercase tracking-wider">Transaction ID:</span>
              <span className="text-foreground font-mono block tracking-wider uppercase mt-1 font-bold">{order.transaction_id || "MOCK-TXN-REF"}</span>
            </div>
          </div>

        </div>

        {/* Order Items */}
        <div className="space-y-4">
          <h3 className="font-brand-header text-xs font-bold uppercase tracking-widest text-muted-foreground border-b border-border/30 pb-2">
            Items Ordered
          </h3>
          
          <div className="space-y-4">
            {order.items.map((item: any) => {
              const selectedAttributes = typeof item.selected_attributes === 'string'
                ? JSON.parse(item.selected_attributes)
                : item.selected_attributes;

              return (
                <div key={item.id} className="flex gap-4 items-center justify-between py-3 border-b border-border/20 last:border-0">
                  <div className="flex gap-4 items-center">
                    <div className="w-12 h-16 rounded-none overflow-hidden bg-secondary border border-border/40 shrink-0">
                      <img
                        src={item.product?.images?.[0] || "/images/headphones.png"}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-foreground line-clamp-1 w-52 md:w-80">{item.product?.name || "Premium Item"}</h4>
                      <p className="text-[9px] font-semibold text-primary uppercase mt-0.5">
                        {item.product?.user?.store_name || item.product?.user?.name || "Official Store"}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1 font-semibold">
                        <span>Price: ${parseFloat(item.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        <span>Qty: {item.quantity}</span>
                      </div>
                      
                      {selectedAttributes && Object.keys(selectedAttributes).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {Object.entries(selectedAttributes).map(([key, val]: [string, any]) => (
                            <span key={key} className="text-[9px] bg-secondary/40 border border-border/60 px-1.5 py-0.5 rounded-none font-bold text-muted-foreground uppercase">
                              {key}: {val}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="font-extrabold text-xs text-foreground">
                    ${(parseFloat(item.price) * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Totals Summary */}
        <div className="border-t border-border/30 pt-6 flex flex-col items-end gap-2 text-xs font-semibold">
          <div className="flex justify-between w-64 text-muted-foreground">
            <span>Subtotal</span>
            <span className="text-foreground font-bold">${parseFloat(order.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between w-64 text-muted-foreground">
            <span>Shipping</span>
            <span className="text-primary font-bold tracking-wider uppercase text-[10px]">FREE</span>
          </div>
          <div className="flex justify-between w-64 border-t border-border/30 pt-4 text-sm font-bold text-foreground">
            <span className="font-brand-header tracking-wider uppercase">Total Paid</span>
            <span className="font-extrabold text-base text-primary">${parseFloat(order.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Customer Delivery Notes */}
        {order.notes && (
          <div className="bg-secondary/15 border border-border p-5 rounded-none text-xs leading-relaxed text-muted-foreground">
            <span className="font-brand-header font-bold text-foreground block mb-1 uppercase tracking-widest text-[9px]">Delivery Instructions</span>
            "{order.notes}"
          </div>
        )}

        {/* Order Actions Block */}
        <div className="no-print border-t border-border/30 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs text-muted-foreground text-center sm:text-left">
            <span className="font-bold text-foreground block mb-0.5">Need help with this order?</span>
            Contact our customer concierge or initiate cancellations/returns below.
          </div>
          <div className="flex gap-3">
            {["pending", "processing"].includes(order.status) && (
              <button
                onClick={handleCancelOrder}
                className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 px-5 py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none flex items-center gap-1.5 cursor-pointer"
              >
                <XCircle size={14} /> Cancel Order
              </button>
            )}
            {order.status === "delivered" && (
              <button
                onClick={handleReturnOrder}
                className="bg-secondary/45 text-foreground hover:bg-black hover:text-white border border-border/80 px-5 py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={14} /> Request Return
              </button>
            )}
            <Link
              href="/contact"
              className="bg-black text-white hover:bg-primary px-5 py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none flex items-center gap-1.5"
            >
              Contact Support <ShieldCheck size={14} />
            </Link>
          </div>
        </div>

        {/* CSS Media Print Override */}
        <style jsx global>{`
          @media print {
            nav, footer, .no-print, button, .bg-secondary\/15, .border {
              background: none !important;
              background-color: transparent !important;
              box-shadow: none !important;
            }
            .fixed, .pt-20 {
              position: static !important;
              padding-top: 0 !important;
            }
            body {
              background: white !important;
              color: black !important;
            }
          }
        `}</style>

        {/* Cancel Order Modal overlay */}
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-border p-8 max-w-md w-full rounded-none space-y-6 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <h3 className="font-brand-header text-xs tracking-widest font-bold uppercase text-foreground">
                  Cancel Order #{order.id}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  className="text-[10px] text-muted-foreground hover:text-foreground font-bold uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={submitCancelOrder} className="space-y-4">
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  We are sorry to hear you want to cancel your order. Please select the primary reason for cancellation so we can improve our collections:
                </p>

                <div className="space-y-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Cancellation Reason</label>
                  <select
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 px-3 py-2 focus:border-primary focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                  >
                    <option value="Changed my mind">Changed my mind</option>
                    <option value="Incorrect size/color selected">Incorrect size/color selected</option>
                    <option value="Delivery time is too long">Delivery time is too long</option>
                    <option value="Found a better price elsewhere">Found a better price elsewhere</option>
                    <option value="Placed order by mistake">Placed order by mistake</option>
                    <option value="Other">Other (Please specify below)</option>
                  </select>
                </div>

                {cancelReason === "Other" && (
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Specify Reason</label>
                    <textarea
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      rows={3}
                      required
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none resize-none text-foreground"
                      placeholder="Please specify why you are cancelling..."
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCancelModalOpen(false)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer text-center bg-transparent"
                  >
                    Keep Order
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-destructive text-white hover:bg-destructive/90 py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none cursor-pointer text-center"
                  >
                    Confirm Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Return Modal Overlay */}
        {isReturnModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm no-print">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-border p-6 w-full max-w-md shadow-xl rounded-none flex flex-col gap-5 dark:bg-black"
            >
              <div className="flex justify-between items-center border-b border-border/30 pb-3">
                <h3 className="font-brand-header text-xs tracking-widest font-bold uppercase text-foreground">
                  Request Return - Order #{order.id}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsReturnModalOpen(false)}
                  className="text-[10px] text-muted-foreground hover:text-foreground font-bold uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={submitReturnOrder} className="space-y-4">
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  We are sorry this item did not meet your expectations. Please let us know why you are returning it so we can assist you better.
                </p>

                <div className="space-y-2">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Return Reason</label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 px-3 py-2 focus:border-primary focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                  >
                    <option value="Sizing mismatch">Sizing mismatch</option>
                    <option value="Incorrect fabric color">Incorrect fabric color</option>
                    <option value="Defective item">Defective item</option>
                    <option value="Not as pictured">Not as pictured</option>
                    <option value="Changed my mind">Changed my mind</option>
                    <option value="Other">Other (Please specify below)</option>
                  </select>
                </div>

                {returnReason === "Other" && (
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Specify Reason</label>
                    <textarea
                      value={customReturnReason}
                      onChange={(e) => setCustomReturnReason(e.target.value)}
                      rows={3}
                      required
                      className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2 px-3 text-xs focus:outline-none transition-colors rounded-none resize-none text-foreground"
                      placeholder="Please specify why you are returning..."
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReturnModalOpen(false)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer text-center bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none cursor-pointer text-center"
                  >
                    Submit Return
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

      </div>
    </div>
  );
}
