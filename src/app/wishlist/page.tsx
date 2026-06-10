"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useWishlistStore } from "@/store/useWishlistStore";
import ProductCard from "@/components/ui/ProductCard";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlistStore();

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-10">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-border/40 pb-6 gap-4">
        <div>
          <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase leading-none">
            My Wishlist
          </h1>
          <div className="open-fashion-divider mt-3">
            <div className="open-fashion-divider-diamond" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Products you've saved and love.</p>
        </div>

        {items.length > 0 && (
          <button
            onClick={() => {
              clearWishlist();
              toast.success("Wishlist cleared");
            }}
            className="font-brand-header text-[10px] font-bold uppercase tracking-widest text-destructive hover:underline"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {/* Grid of Wishlist Items */}
      {items.length === 0 ? (
        <div className="text-center py-20 bg-secondary/15 border border-border/50 rounded-none max-w-xl mx-auto w-full">
          <Heart className="mx-auto text-muted-foreground mb-4" size={36} />
          <h3 className="font-brand-header text-base font-bold mb-2">Your Wishlist is Empty</h3>
          <p className="text-xs text-muted-foreground mb-6">Explore our collections and save your favorite items here.</p>
          <Link
            href="/shop"
            className="luxury-btn-primary py-3.5 px-8 text-xs tracking-widest"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {items.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
