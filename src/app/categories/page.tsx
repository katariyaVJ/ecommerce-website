"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  // Pre-configured Unsplash backgrounds for fashion/bags/accessories
  const categoryImages: Record<string, string> = {
    apparel: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
    bags: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    shoes: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
    beauty: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80",
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          CATEGORIES
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-2">
          Browse luxury segments crafted by hand and filtered precisely to fit your design and color tastes.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((cat, i) => {
          const bgImage = categoryImages[cat.slug] || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80";
          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group overflow-hidden rounded-none border border-border/80 bg-white flex flex-col relative h-[380px] shadow-sm"
            >
              {/* Image Frame */}
              <div className="absolute inset-0 z-0">
                <img
                  src={bgImage}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-35 group-hover:opacity-45"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent" />
              </div>

              {/* Text Container */}
              <div className="relative z-10 flex flex-col justify-end h-full p-8 md:p-10 space-y-6">
                <div>
                  <span className="text-[9px] font-brand-header text-primary font-bold tracking-widest uppercase block mb-1">
                    Luxury Selection
                  </span>
                  <h2 className="font-brand-header text-2xl md:text-3xl font-extrabold tracking-wider leading-none uppercase text-foreground">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-muted-foreground max-w-sm mt-3 leading-relaxed">
                    {cat.description || `Browse the unique collections of handpicked apparel, leather bags, and shoes in ${cat.name}.`}
                  </p>
                </div>

                {/* Subcategories / children links */}
                {cat.children && cat.children.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {cat.children.map((child: any) => (
                      <Link
                        key={child.id}
                        href={`/shop?category=${child.slug}`}
                        className="text-[10px] font-bold uppercase bg-white/80 hover:bg-black hover:text-white border border-border/60 px-3 py-1.5 transition-colors rounded-none"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="luxury-btn-primary py-3 px-6 text-xs uppercase tracking-widest inline-flex items-center gap-1.5"
                  >
                    Explore Items <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
