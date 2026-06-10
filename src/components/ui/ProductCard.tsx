"use client";

import React from "react";
import Link from "next/link";
import { Eye, ShoppingBag, Heart, ArrowRightLeft } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCompareStore } from "@/store/useCompareStore";
import { useCurrencyStore } from "@/store/useCurrencyStore";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    slug: string;
    price: number | string;
    stock: number;
    images?: string[];
    category?: {
      name: string;
    };
    description?: string;
    sale_price?: string | number | null;
  };
  onQuickView?: (product: any) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const setCartOpen = useCartStore((state) => state.setCartOpen);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
  const addToCompare = useCompareStore((state) => state.addToCompare);
  const isInCompare = useCompareStore((state) => state.isInCompare);
  const formatPrice = useCurrencyStore((state) => state.formatPrice);

  const isProductInWishlist = isInWishlist(product.id);
  const isProductInCompare = isInCompare(product.id);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isProductInWishlist) {
      removeFromWishlist(product.id);
      toast.success("Removed from wishlist");
    } else {
      addToWishlist(product);
      toast.success("Saved to wishlist!");
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }
    addToCart(product, 1);
    toast.success("Added to cart!");
    setCartOpen(true);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isProductInCompare) {
        toast.error("Already in Compare shelf!");
    } else {
        addToCompare(product);
        toast.success("Added to Compare shelf!");
    }
  };

  return (
    <Link 
      href={`/shop/${product.slug}`} 
      className="group flex flex-col h-full bg-white border border-border/20 p-3 rounded-none relative hover:shadow-lg transition-all cursor-pointer"
    >
      {/* Product Image Wrapper */}
      <div className="relative aspect-[3/4] rounded-none overflow-hidden bg-secondary/40 flex-shrink-0">
        <img
          src={product.images?.[0] || "/images/headphones.png"}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Compare Button */}
        <button
          onClick={handleCompare}
          className={`absolute bottom-3 right-12 p-2 bg-white/80 hover:bg-white rounded-none border border-border/40 transition-colors shadow-sm z-10 ${
            isProductInCompare ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <ArrowRightLeft size={16} />
        </button>

        {/* Wishlist Heart Toggle Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute bottom-3 right-3 p-2 bg-white/80 hover:bg-white rounded-none border border-border/40 transition-colors shadow-sm z-10 ${
            isProductInWishlist ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <Heart size={16} fill={isProductInWishlist ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Product Details Block */}
      <div className="flex-1 flex flex-col justify-between pt-4">
        <div>
          <p className="text-[9px] font-brand-header text-primary font-bold tracking-widest mb-1 uppercase">
            {product.category?.name || "Open Fashion"}
          </p>
          <h3 className="font-medium text-xs text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>
        <p className="font-extrabold text-sm text-foreground mt-2">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  );
}
