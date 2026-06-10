"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCompareStore } from "@/store/useCompareStore";
import { useCartStore } from "@/store/useCartStore";
import { Trash2, ShoppingBag, ArrowRightLeft, Check } from "lucide-react";
import toast from "react-hot-toast";

export default function ComparePage() {
  const { items, removeFromCompare, clearCompare } = useCompareStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const setCartOpen = useCartStore((state) => state.setCartOpen);
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleQuickAdd = (product: any) => {
    if (product.stock <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }
    addToCart(product, 1);
    toast.success("Added to cart!");
    setCartOpen(true);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center flex flex-col items-center justify-center space-y-6 min-h-[50vh]">
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center opacity-70">
          <ArrowRightLeft size={32} className="text-muted-foreground" />
        </div>
        <div>
          <h2 className="font-brand-header text-2xl font-bold tracking-widest uppercase mb-2">Compare Shelf is Empty</h2>
          <p className="text-muted-foreground text-sm">Add some products to compare their features side by side.</p>
        </div>
        <Link href="/shop" className="luxury-btn-primary py-3 px-8 text-xs font-bold uppercase tracking-widest mt-4">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-border pb-6 gap-4 mb-10">
        <div>
          <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
            Product Comparison
          </h1>
          <p className="text-xs text-muted-foreground mt-2">
            Compare features, pricing, and availability side by side.
          </p>
        </div>
        <button
          onClick={clearCompare}
          className="text-[10px] font-bold text-destructive hover:underline uppercase tracking-widest flex items-center gap-1"
        >
          <Trash2 size={14} /> Clear All
        </button>
      </div>

      <div className="overflow-x-auto pb-6">
        <div className="inline-flex min-w-full border border-border/60">
          {/* Features Column */}
          <div className="w-48 sm:w-64 flex-shrink-0 bg-secondary/20 border-r border-border/60 flex flex-col font-brand-header text-xs font-bold uppercase tracking-widest">
            <div className="h-64 sm:h-80 border-b border-border/60 p-4 flex items-end">
              Product
            </div>
            <div className="h-16 border-b border-border/60 p-4 flex items-center">Price</div>
            <div className="h-16 border-b border-border/60 p-4 flex items-center">Availability</div>
            <div className="h-16 border-b border-border/60 p-4 flex items-center">Brand/Store</div>
            <div className="p-4 flex items-center min-h-[120px]">Description</div>
          </div>

          {/* Product Columns */}
          {items.map((item) => {
            const itemPrice = parseFloat(String(item.sale_price || item.price));
            return (
              <div key={item.id} className="w-64 sm:w-80 flex-shrink-0 border-r border-border/60 flex flex-col bg-white relative">
                <button
                  onClick={() => removeFromCompare(item.id)}
                  className="absolute top-2 right-2 p-1.5 bg-white shadow-sm border border-border/40 text-muted-foreground hover:text-destructive z-10"
                >
                  <Trash2 size={14} />
                </button>

                <div className="h-64 sm:h-80 border-b border-border/60 flex flex-col">
                  <div className="h-40 sm:h-48 overflow-hidden bg-secondary flex-shrink-0 border-b border-border/40">
                    <img
                      src={item.images?.[0] || "/images/headphones.png"}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <Link href={`/shop/${item.slug || item.id}`} className="font-bold text-sm hover:text-primary line-clamp-2">
                      {item.name}
                    </Link>
                    <button
                      onClick={() => handleQuickAdd(item)}
                      className="luxury-btn-primary w-full py-2 text-[10px] mt-2 flex justify-center items-center gap-1.5"
                    >
                      <ShoppingBag size={12} /> Add to Cart
                    </button>
                  </div>
                </div>

                <div className="h-16 border-b border-border/60 p-4 flex items-center font-extrabold text-foreground text-sm">
                  ${itemPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>

                <div className="h-16 border-b border-border/60 p-4 flex items-center text-xs font-semibold">
                  {item.stock > 0 ? (
                    <span className="text-green-600 flex items-center gap-1"><Check size={14} /> In Stock ({item.stock})</span>
                  ) : (
                    <span className="text-red-500">Out of Stock</span>
                  )}
                </div>

                <div className="h-16 border-b border-border/60 p-4 flex items-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  {item.brand || item.category?.name || "Open Fashion"}
                </div>

                <div className="p-4 flex-1 text-xs text-muted-foreground leading-relaxed min-h-[120px]">
                  {item.description ? (
                    <div className="line-clamp-5">{item.description.replace(/<[^>]+>/g, '')}</div>
                  ) : (
                    <span className="italic">No description available.</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
