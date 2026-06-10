"use client";
 
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import Link from "next/link";
import toast from "react-hot-toast";
 
const CartDrawer = () => {
  const { items, isCartOpen, setCartOpen, updateQuantity, removeFromCart, getTotalPrice } = useCartStore();
 
  const handleQtyChange = (itemId: number, newQty: number, maxStock: number) => {
    if (newQty < 1) return;
    if (newQty > maxStock) {
      return toast.error(`Only ${maxStock} items available in stock.`);
    }
    updateQuantity(itemId, newQty);
  };
 
  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
 
          {/* Drawer Body */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white border-l border-border flex flex-col h-screen max-h-screen shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-primary" size={20} />
                <h2 className="font-brand-header text-sm tracking-widest font-black uppercase text-foreground">
                  SHOPPING BAG
                </h2>
                <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 font-bold rounded-none ml-1">
                  {items.reduce((total, item) => total + item.quantity, 0)} ITEMS
                </span>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 hover:bg-secondary/40 text-muted-foreground hover:text-foreground transition-colors rounded-none"
              >
                <X size={18} />
              </button>
            </div>
 
            {/* Cart Items List */}
            <div className="flex-grow overflow-y-auto p-6 space-y-5 bg-[#FCFCFC] no-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="w-12 h-12 bg-secondary border border-border/40 flex items-center justify-center mb-4 rounded-none rotate-45">
                    <ShoppingBag size={22} className="text-muted-foreground -rotate-45" />
                  </div>
                  <h3 className="font-brand-header text-xs tracking-widest uppercase font-bold text-foreground mb-1">Your bag is empty</h3>
                  <p className="text-[11px] text-muted-foreground max-w-[240px] mb-6 leading-relaxed">
                    Explore our curated premium catalog to add items to your shopping cart.
                  </p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="luxury-btn-primary px-8 py-3.5 text-[10px]"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => {
                  const price = parseFloat(String(item.product.sale_price || item.product.price));
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      key={item.id}
                      className="flex gap-4 p-4 bg-white border border-border rounded-none hover:border-primary/20 transition-all shadow-sm"
                    >
                      {/* Product Thumbnail */}
                      <div className="w-16 h-20 bg-secondary flex-shrink-0 border border-border/40 rounded-none overflow-hidden">
                        <img
                          src={item.product.images?.[0] || "/images/headphones.png"}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
 
                      {/* Product Info & Actions */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-bold text-xs text-foreground line-clamp-1 w-44">
                              {item.product.name}
                            </h4>
                            <p className="text-[9px] font-semibold text-primary uppercase mt-0.5">
                              {item.product.user?.store_name || item.product.user?.name || "Official Store"}
                            </p>
                            <button
                              onClick={() => {
                                removeFromCart(item.id);
                                toast.success("Removed from bag");
                              }}
                              className="text-muted-foreground hover:text-destructive transition-colors p-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          
                          {/* Attribute displays if selected */}
                          {item.selected_attributes && Object.keys(item.selected_attributes).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {Object.entries(item.selected_attributes).map(([key, val]) => (
                                <span key={key} className="text-[9px] bg-secondary/60 border border-border/50 px-1.5 py-0.5 rounded-none font-bold text-muted-foreground uppercase">
                                  {key}: {val}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
 
                        {/* Pricing and Qty Changer */}
                        <div className="flex items-end justify-between mt-2">
                          <p className="font-extrabold text-xs text-foreground">
                            ${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </p>
                          <div className="flex items-center gap-2 border border-border bg-secondary/10 px-2 py-0.5 rounded-none shrink-0 justify-between w-20">
                            <button
                              onClick={() => handleQtyChange(item.id, item.quantity - 1, item.product.stock)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={11} />
                            </button>
                            <span className="text-[11px] font-bold text-foreground">{item.quantity}</span>
                            <button
                              onClick={() => handleQtyChange(item.id, item.quantity + 1, item.product.stock)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              disabled={item.quantity >= (item.product.stock || 99)}
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
 
            {/* Footer Summary & Checkout button */}
            {items.length > 0 && (
              <div className="p-6 pb-8 border-t border-border bg-white shrink-0 space-y-4 shadow-[0_-8px_30px_rgb(0,0,0,0.02)]">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-semibold">SUBTOTAL</span>
                  <span className="font-extrabold text-sm text-primary">${getTotalPrice().toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-muted-foreground border-b border-border/30 pb-3 font-medium">
                  <span>SHIPPING</span>
                  <span className="text-primary font-bold tracking-wider uppercase">FREE DISPATCH</span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground uppercase font-bold tracking-wider">
                  <ShieldCheck size={12} className="text-primary" /> SECURE CHECKOUT • 256-BIT SSL ENCRYPTION
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors flex items-center justify-center gap-2 rounded-none text-center"
                  >
                    Proceed to Checkout <ArrowRight size={14} />
                  </Link>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="w-full text-center text-[10px] font-brand-header tracking-wider uppercase font-bold py-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
 
export default CartDrawer;
