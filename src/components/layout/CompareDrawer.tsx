"use client";

import React, { useState } from "react";
import { useCompareStore } from "@/store/useCompareStore";
import { useCartStore } from "@/store/useCartStore";
import { X, ArrowRightLeft, Star, ShoppingBag, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function CompareDrawer() {
  const { items, removeFromCompare, clearCompare } = useCompareStore();
  const { addToCart, setCartOpen } = useCartStore();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleAddFromCompare = (product: any) => {
    if (product.stock <= 0) {
      return toast.error("This item is out of stock.");
    }
    addToCart(product, 1);
    toast.success("Added to cart from Compare!");
    setCartOpen(true);
    removeFromCompare(product.id);
  };

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans">
      {/* Floating Mini Compare Pill (only if not expanded) */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setIsExpanded(true)}
            className="bg-black hover:bg-primary text-white flex items-center gap-2.5 px-5 py-3 shadow-2xl border border-white/20 transition-all font-bold tracking-widest text-[10px] uppercase rounded-none cursor-pointer"
          >
            <ArrowRightLeft size={14} className="animate-pulse" />
            <span>Compare ({items.length}/3)</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Full Modal Comparison Overlay */}
      <AnimatePresence>
        {isExpanded && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white border border-border max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative rounded-none text-foreground"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-border/30 pb-4">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft size={16} className="text-primary" />
                  <h3 className="font-brand-header text-sm tracking-widest font-black uppercase">
                    Product Specifications Comparison
                  </h3>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={clearCompare}
                    className="text-[9px] font-bold text-muted-foreground hover:text-destructive uppercase tracking-widest transition-colors"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="p-1 hover:text-primary transition-colors text-muted-foreground"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Compare Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {items.map((prod) => {
                  const hasDiscount = !!prod.sale_price;
                  const priceToRender = parseFloat(prod.sale_price || prod.price);

                  return (
                    <div
                      key={prod.id}
                      className="border border-border/80 p-4 space-y-4 flex flex-col justify-between bg-secondary/10 relative group"
                    >
                      {/* Delete icon */}
                      <button
                        onClick={() => removeFromCompare(prod.id)}
                        className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-destructive transition-colors"
                        title="Remove from comparison"
                      >
                        <Trash2 size={13} />
                      </button>

                      {/* Photo and category */}
                      <div className="space-y-2">
                        <div className="aspect-[3/4] bg-secondary overflow-hidden border border-border/40 shrink-0">
                          <img src={prod.images?.[0] || "/images/headphones.png"} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div>
                          <span className="text-[8px] text-primary font-bold uppercase tracking-widest block">
                            {prod.category?.name || "Boutique SKU"}
                          </span>
                          <h4 className="font-bold text-xs text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {prod.name}
                          </h4>
                        </div>
                      </div>

                      {/* Specs stack */}
                      <div className="space-y-2.5 divide-y divide-border/20 text-[10px] text-muted-foreground pt-2">
                        <div className="flex justify-between pt-2">
                          <span className="font-bold text-foreground">Atelier Pricing</span>
                          {hasDiscount ? (
                            <span className="text-primary font-extrabold">${priceToRender.toFixed(2)} <span className="line-through text-muted-foreground/60 text-[9px] font-normal">${parseFloat(prod.price).toFixed(2)}</span></span>
                          ) : (
                            <span className="text-foreground font-extrabold">${parseFloat(prod.price).toFixed(2)}</span>
                          )}
                        </div>

                        <div className="flex justify-between pt-2">
                          <span className="font-bold text-foreground">Stock limits</span>
                          <span className={prod.stock > 0 ? "text-emerald-600 font-bold" : "text-destructive font-bold"}>
                            {prod.stock > 0 ? `${prod.stock} items` : "Out of Stock"}
                          </span>
                        </div>

                        <div className="flex justify-between pt-2">
                          <span className="font-bold text-foreground">Quality Rating</span>
                          <div className="flex gap-0.5 text-amber-500">
                            {Array(5).fill(0).map((_, i) => (
                              <Star key={i} size={8} className="fill-current" />
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col pt-2 text-left gap-1">
                          <span className="font-bold text-foreground">Overview Summary</span>
                          <p className="line-clamp-2 leading-relaxed text-[9px]">
                            {prod.description || "Organic threads, designer custom cuts, Italy luxury fashion."}
                          </p>
                        </div>
                      </div>

                      {/* Add CTA */}
                      <button
                        onClick={() => handleAddFromCompare(prod)}
                        className="w-full bg-black hover:bg-primary text-white py-2 text-[9px] uppercase font-bold tracking-widest transition-colors rounded-none cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        Buy Now <ShoppingBag size={10} />
                      </button>
                    </div>
                  );
                })}

                {/* Blank Slots */}
                {Array(3 - items.length).fill(0).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-dashed border-border/80 flex flex-col items-center justify-center p-6 text-center text-muted-foreground min-h-[300px]"
                  >
                    <ArrowRightLeft size={24} className="opacity-30 mb-2" />
                    <p className="text-[10px] uppercase tracking-wider font-bold">Slot Available</p>
                    <p className="text-[9px] mt-1 text-muted-foreground/60">Add products from shop catalog grid to compare details.</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
