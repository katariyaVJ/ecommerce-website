"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ShoppingBag } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import ProductCard from "@/components/ui/ProductCard";

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        const response = await api.get("/products?sort=latest");
        setProducts(response.data.data || response.data);
      } catch (error) {
        console.error("Failed to load new arrivals", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLatestProducts();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-12">
      {/* Hero header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="w-12 h-12 bg-primary/10 text-primary rounded-none border border-primary/20 flex items-center justify-center mx-auto rotate-45">
          <Sparkles size={20} className="-rotate-45" />
        </div>
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase leading-none mt-6">
          New Arrivals
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Be the first to browse our latest high-performance summer releases, drop-fresh premium items, and classic upgrades.
        </p>
      </div>

      {/* Product list grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-secondary/80 rounded-none mb-4" />
              <div className="h-3 bg-secondary rounded-none w-1/2 mb-2" />
              <div className="h-5 bg-secondary rounded-none w-3/4 mb-2" />
              <div className="h-3 bg-secondary rounded-none w-1/4" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-secondary/15 border border-border/50 rounded-none max-w-xl mx-auto w-full">
          <ShoppingBag className="mx-auto text-muted-foreground mb-4" size={36} />
          <h3 className="font-brand-header text-base font-bold mb-2">No New Arrivals</h3>
          <p className="text-xs text-muted-foreground mb-6">Our new summer collection is dropping soon!</p>
          <Link
            href="/shop"
            className="luxury-btn-primary py-3.5 px-8 text-xs tracking-widest"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
