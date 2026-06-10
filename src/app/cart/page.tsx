"use client";

import React, { useState, useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Bookmark, MoveRight, Tag, Sparkles } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, getTotalPrice } = useCartStore();
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [savedForLater, setSavedForLater] = useState<any[]>([]);

  // Load Saved for Later items on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = JSON.parse(localStorage.getItem("saved_for_later") || "[]");
      setSavedForLater(saved);
    }
  }, []);

  const handleQtyChange = (itemId: number, newQty: number, maxStock: number) => {
    if (newQty < 1) return;
    if (newQty > maxStock) {
      return toast.error(`Only ${maxStock} items available in stock.`);
    }
    updateQuantity(itemId, newQty);
  };

  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!code) return toast.error("Please enter a coupon code");

    setIsValidatingCoupon(true);
    try {
      const api = (await import("@/lib/axios")).default;
      const res = await api.post('/coupon/validate', { code });
      
      setDiscountPercent(parseFloat(res.data.discount_percent));
      setAppliedCode(res.data.code);
      toast.success(res.data.message);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid coupon code.");
      setDiscountPercent(0);
      setAppliedCode("");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleSaveForLater = (item: any) => {
    // Remove duplicate if already present in saved shelving
    const filteredSaved = savedForLater.filter((i) => i.product.id !== item.product.id);
    const updated = [...filteredSaved, item];
    setSavedForLater(updated);
    localStorage.setItem("saved_for_later", JSON.stringify(updated));
    removeFromCart(item.id);
    toast.success("Saved item for later shelving!");
  };

  const handleMoveToBag = (item: any) => {
    const { product, quantity, selected_attributes } = item;
    // Add back to cart
    useCartStore.getState().addToCart(product, quantity, selected_attributes);
    // Remove from saved shelves
    const updated = savedForLater.filter((i) => i.id !== item.id);
    setSavedForLater(updated);
    localStorage.setItem("saved_for_later", JSON.stringify(updated));
    toast.success("Moved back to shopping bag!");
  };

  const handleRemoveSaved = (itemId: number) => {
    const updated = savedForLater.filter((i) => i.id !== itemId);
    setSavedForLater(updated);
    localStorage.setItem("saved_for_later", JSON.stringify(updated));
    toast.success("Removed saved item completely.");
  };

  const subtotal = getTotalPrice();
  const discountAmount = subtotal * discountPercent;
  const estimatedTotal = subtotal - discountAmount;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-14">
      
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          SHOPPING BAG
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-secondary/15 border border-border/50 rounded-none max-w-2xl mx-auto w-full">
          <ShoppingBag className="mx-auto text-muted-foreground mb-4" size={36} />
          <h3 className="font-brand-header text-base font-bold mb-2">Your Bag is Empty</h3>
          <p className="text-xs text-muted-foreground mb-6">Explore our latest high-end luxury collections.</p>
          <Link
            href="/shop"
            className="luxury-btn-primary py-3.5 px-8 text-xs tracking-widest"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left panel: cart items listing */}
          <div className="lg:col-span-8 space-y-6">
            {items.map((item) => {
              const itemPrice = parseFloat(String(item.product.sale_price || item.product.price));
              return (
                <div
                  key={item.id}
                  className="bg-white border border-border p-5 rounded-none flex gap-4 sm:gap-6 justify-between items-center relative hover:shadow-md transition-shadow"
                >
                  <div className="flex gap-4 sm:gap-6 items-center">
                    <div className="w-16 h-20 rounded-none overflow-hidden bg-secondary border border-border/40 shrink-0">
                      <Link href={`/shop/${item.product.slug}`}>
                        <img
                          src={item.product.images?.[0] || "/images/headphones.png"}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                    </div>

                    <div className="space-y-1">
                      <Link href={`/shop/${item.product.slug}`} className="hover:text-primary transition-colors">
                        <h3 className="font-bold text-xs sm:text-sm text-foreground line-clamp-1 w-44 sm:w-64">
                          {item.product.name}
                        </h3>
                      </Link>
                      
                      {/* Attributes */}
                      {item.selected_attributes && Object.keys(item.selected_attributes).length > 0 && (
                        <div className="flex flex-wrap gap-2 text-[9px] font-bold text-muted-foreground uppercase">
                          {Object.entries(item.selected_attributes).map(([k, v]) => (
                            <span key={k} className="bg-secondary/45 px-1.5 py-0.5 border border-border/45">
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="font-extrabold text-xs sm:text-sm text-foreground pt-1">
                        ${itemPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  {/* Quantity adjusters & Actions */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
                    <div className="flex items-center border border-border w-24 px-2 py-1 bg-secondary/10 shrink-0 justify-between">
                      <button
                        onClick={() => handleQtyChange(item.id, item.quantity - 1, item.product.stock)}
                        className="text-muted-foreground hover:text-foreground p-0.5"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-[11px] font-bold text-foreground">{item.quantity}</span>
                      <button
                        onClick={() => handleQtyChange(item.id, item.quantity + 1, item.product.stock)}
                        className="text-muted-foreground hover:text-foreground p-0.5"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveForLater(item)}
                        className="text-muted-foreground hover:text-primary transition-colors p-1.5 border border-border/60 hover:border-primary flex items-center justify-center bg-white"
                        title="Save for Later shelving"
                      >
                        <Bookmark size={14} />
                      </button>
                      <button
                        onClick={() => {
                          removeFromCart(item.id);
                          toast.success("Removed from bag");
                        }}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1.5 border border-border/60 hover:border-destructive flex items-center justify-center bg-white"
                        title="Remove Item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Right panel: Summary & Promo codes */}
          <div className="lg:col-span-4 space-y-6 w-full">
            
            {/* Promo Codes application */}
            <div className="bg-white border border-border p-6 rounded-none space-y-4">
              <h3 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Tag size={13} className="text-primary" /> Have a Coupon Code?
              </h3>
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  placeholder="WELCOME10 or LUXURY20"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 bg-secondary/15 border border-border/80 focus:border-primary px-3 py-2 text-xs focus:outline-none rounded-none text-foreground font-semibold uppercase"
                />
                <button
                  type="submit"
                  className="bg-black hover:bg-black/90 text-white text-[10px] uppercase font-bold tracking-widest px-4 py-2 border border-black transition-colors rounded-none cursor-pointer"
                >
                  Apply
                </button>
              </form>
              <div className="text-[9px] text-muted-foreground/80 leading-relaxed font-semibold">
                Tip: Use <span className="text-primary font-bold">LUXURY20</span> for 20% off or <span className="text-primary font-bold">WELCOME10</span> for 10% off.
              </div>
            </div>

            {/* Order summary card */}
            <div className="bg-white border border-border p-6 rounded-none space-y-6">
              <h2 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground border-b border-border/30 pb-3 flex items-center gap-2">
                Order Summary
              </h2>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center text-muted-foreground font-semibold">
                  <span>Subtotal</span>
                  <span className="text-foreground font-bold">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                {appliedCode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="flex justify-between items-center text-primary font-bold text-[10px] uppercase"
                  >
                    <span>Coupon ({appliedCode})</span>
                    <span>-${discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </motion.div>
                )}

                <div className="flex justify-between items-center text-muted-foreground font-semibold">
                  <span>Shipping</span>
                  <span className="text-primary font-bold tracking-wider uppercase text-[10px]">FREE</span>
                </div>

                <div className="flex justify-between items-center border-t border-border/80 pt-4 text-sm font-bold text-foreground">
                  <span className="font-brand-header tracking-wider uppercase">Estimated Total</span>
                  <span className="font-extrabold text-base text-primary">${estimatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <Link
                href={{
                  pathname: "/checkout",
                  query: appliedCode ? { code: appliedCode, discount: discountPercent } : undefined
                }}
                className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors flex items-center justify-center gap-2 rounded-none mt-2 inline-block text-center"
              >
                Checkout Order <ArrowRight size={14} />
              </Link>
            </div>

          </div>

        </div>
      )}

      {/* SAVED FOR LATER SHELVING SECTION */}
      {savedForLater.length > 0 && (
        <div className="border-t border-border/60 pt-14 space-y-8">
          <div className="flex items-center gap-2 text-foreground">
            <Bookmark className="text-primary" size={18} />
            <h2 className="font-brand-header text-sm tracking-widest font-extrabold uppercase">
              Saved For Later Shelving ({savedForLater.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedForLater.map((item) => {
              const itemPrice = parseFloat(String(item.product.sale_price || item.product.price));
              return (
                <div
                  key={item.id}
                  className="bg-white border border-border p-5 flex gap-4 items-center justify-between shadow-sm rounded-none hover:shadow-md transition-all"
                >
                  <div className="flex gap-4 items-center">
                    <div className="w-16 h-20 rounded-none overflow-hidden bg-secondary border border-border/40 shrink-0">
                      <img
                        src={item.product.images?.[0] || "/images/headphones.png"}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-foreground line-clamp-1 w-48">
                        {item.product.name}
                      </h4>
                      <p className="font-extrabold text-xs text-foreground">
                        ${itemPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      {item.selected_attributes && Object.keys(item.selected_attributes).length > 0 && (
                        <div className="flex gap-1.5 text-[8px] font-bold text-muted-foreground uppercase">
                          {Object.entries(item.selected_attributes).map(([k, v]) => (
                            <span key={k} className="bg-secondary/40 px-1 py-0.5">
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      onClick={() => handleMoveToBag(item)}
                      className="bg-black hover:bg-primary text-white text-[9px] font-bold uppercase tracking-widest py-2 px-3 transition-colors flex items-center justify-center gap-1 border border-black rounded-none cursor-pointer"
                    >
                      Move to Bag <MoveRight size={10} />
                    </button>
                    <button
                      onClick={() => handleRemoveSaved(item.id)}
                      className="text-muted-foreground hover:text-destructive border border-border/60 hover:border-destructive text-[9px] font-bold uppercase tracking-widest py-2 px-3 bg-white transition-colors rounded-none cursor-pointer text-center"
                    >
                      Delete Shelve
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
