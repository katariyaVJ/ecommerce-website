"use client";

import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShoppingBag, Loader2, SlidersHorizontal, X, Star, Check, LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import ProductCard from "@/components/ui/ProductCard";
import toast from "react-hot-toast";
import { useCartStore } from "@/store/useCartStore";

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Pagination State
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Advanced Filters State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");

  // Quick View State
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);
  const [selectedQuickViewImage, setSelectedQuickViewImage] = useState("");
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);
  const [quickViewAttributes, setQuickViewAttributes] = useState<Record<string, string>>({});
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const addToCart = useCartStore((state) => state.addToCart);
  const setCartOpen = useCartStore((state) => state.setCartOpen);

  // Fetch Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Products based on search, category, sort, filters
  const fetchProducts = async (isLoadMore = false) => {
    if (isLoadMore) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      let url = `/products?sort=${sortBy}&page=${isLoadMore ? page + 1 : 1}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (selectedCategory) url += `&category=${encodeURIComponent(selectedCategory)}`;
      if (maxPrice < 1000) url += `&maxPrice=${maxPrice}`;
      if (selectedSize) url += `&size=${encodeURIComponent(selectedSize)}`;
      if (selectedColor) url += `&color=${encodeURIComponent(selectedColor)}`;
      if (selectedBrand) url += `&brand=${encodeURIComponent(selectedBrand)}`;
      if (selectedRating) url += `&rating=${selectedRating}`;
      
      const response = await api.get(url);
      const fetchedProducts = response.data.data || response.data;
      
      if (isLoadMore) {
        setProducts((prev) => [...prev, ...fetchedProducts]);
        setPage((prev) => prev + 1);
      } else {
        setProducts(fetchedProducts);
        setPage(1);
      }
      
      // Determine if there are more pages
      if (response.data.last_page) {
        setHasMore((isLoadMore ? page + 1 : 1) < response.data.last_page);
      } else {
        setHasMore(false); // If no pagination meta, assume no more
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
      toast.error("Error loading products");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchProducts(false);
  }, [selectedCategory, sortBy, maxPrice, selectedSize, selectedColor, selectedBrand, selectedRating]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(false);
  };

  const filteredCatalog = products; // Filters are now applied on the backend

  // Open Quick View Overlay
  const handleOpenQuickView = (product: any) => {
    setQuickViewProduct(product);
    setSelectedQuickViewImage(product.images?.[0] || "/images/headphones.png");
    setQuickViewQuantity(1);

    // Initialize attributes sizing
    const dbAttributes = product.attributes
      ? (typeof product.attributes === "string" ? JSON.parse(product.attributes) : product.attributes)
      : {};
    
    const defaults: Record<string, string> = {};
    Object.entries(dbAttributes).forEach(([key, values]: [string, any]) => {
      if (Array.isArray(values) && values.length > 0) {
        defaults[key] = values[0];
      }
    });
    if (!defaults.Size) defaults.Size = "M";
    setQuickViewAttributes(defaults);
  };

  // Quick View Cart dispatch
  const handleQuickViewAddToCart = () => {
    if (!quickViewProduct) return;
    if (quickViewProduct.stock <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }
    setIsAddingToCart(true);
    setTimeout(() => {
      addToCart(quickViewProduct, quickViewQuantity, quickViewAttributes);
      toast.success("Added to cart successfully!");
      setIsAddingToCart(false);
      setQuickViewProduct(null);
      setCartOpen(true);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-10">
      
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          SHOP CATALOG
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed mt-2">
          Discover lightweight summer collections, signature leather bag details, and luxury accessories.
        </p>
      </div>

      {/* Minimalist Filter Bar */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between border-y border-border/80 py-6">
        
        {/* Left Actions: Search & Collapsible toggle */}
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-center">
          <form onSubmit={handleSearchSubmit} className="w-full sm:w-80 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items by name, SKU..."
              className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 pl-11 pr-4 text-xs focus:outline-none transition-colors rounded-none"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <button type="submit" className="hidden" />
          </form>

          <button
            onClick={() => setIsFilterOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary/20 hover:bg-secondary/40 border border-border/80 px-5 py-3 text-xs font-bold uppercase tracking-wider rounded-none cursor-pointer text-foreground transition-all"
          >
            <SlidersHorizontal size={14} className="text-primary" /> Filter Options
          </button>
        </div>

        {/* Categories & Sorting Selects */}
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-center justify-between sm:justify-end">
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hidden md:inline">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-48 bg-secondary/30 border border-border/80 px-4 py-3 focus:border-primary focus:outline-none text-xs font-semibold rounded-none appearance-none cursor-pointer text-foreground"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hidden md:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-48 bg-secondary/30 border border-border/80 px-4 py-3 focus:border-primary focus:outline-none text-xs font-semibold rounded-none appearance-none cursor-pointer text-foreground animate-none"
            >
              <option value="latest">Latest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {/* Grid/List Layout View Toggle */}
          <div className="flex items-center gap-1 border border-border/80 p-1 bg-secondary/10 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 transition-colors rounded-none cursor-pointer ${
                viewMode === "grid" ? "bg-black text-white" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Grid View Layout"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`p-1.5 transition-colors rounded-none cursor-pointer ${
                viewMode === "list" ? "bg-black text-white" : "text-muted-foreground hover:text-foreground"
              }`}
              title="List View Layout"
            >
              <List size={14} />
            </button>
          </div>

        </div>

      </div>

      {/* Catalog Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="animate-pulse flex flex-col">
              <div className="aspect-[3/4] bg-secondary/60 mb-4" />
              <div className="h-4 bg-secondary rounded w-1/3 mb-2" />
              <div className="h-6 bg-secondary rounded w-3/4 mb-2" />
              <div className="h-4 bg-secondary rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : filteredCatalog.length === 0 ? (
        <div className="text-center py-20 bg-secondary/10 border border-border/50 rounded-none w-full">
          <ShoppingBag className="mx-auto text-muted-foreground mb-4" size={36} />
          <h3 className="font-brand-header text-base font-bold mb-2">No Products Found</h3>
          <p className="text-xs text-muted-foreground mb-6">Try resetting search filters or keywords.</p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCategory("");
              setSortBy("latest");
              setMaxPrice(1000);
              setSelectedRating(null);
              setSelectedSize("");
              setSelectedColor("");
              setSelectedBrand("");
            }}
            className="luxury-btn-primary py-3.5 text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredCatalog.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (i % 8) * 0.05 }}
              >
                <ProductCard product={product} onQuickView={handleOpenQuickView} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {filteredCatalog.map((product, i) => {
              const itemPrice = parseFloat(product.sale_price || product.price);
              const isDiscounted = !!product.sale_price;
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (i % 8) * 0.05 }}
                  className="bg-white border border-border p-5 flex flex-col md:flex-row gap-6 items-center justify-between group hover:shadow-md transition-all rounded-none"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
                    <div className="w-24 h-32 overflow-hidden bg-secondary border border-border/40 shrink-0 relative">
                      <img
                        src={product.images?.[0] || "/images/headphones.png"}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {isDiscounted && (
                        <span className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider">
                          Sale
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 text-center sm:text-left flex-1">
                      <span className="text-[9px] text-primary font-bold uppercase tracking-widest block">
                        {product.category?.name || "Boutique SKU"}
                      </span>
                      <h3 className="font-extrabold text-sm sm:text-base text-foreground hover:text-primary transition-colors">
                        <Link href={`/shop/${product.slug}`}>{product.name}</Link>
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 max-w-lg">
                        {product.description || "Indulge in organic, certified, ultra-durable premium items handcrafted by Studio Open Fashion."}
                      </p>
                      <div className="flex gap-1 justify-center sm:justify-start">
                        {Array(5).fill(0).map((_, idx) => (
                          <Star key={idx} size={10} className="text-amber-500 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 shrink-0 items-center md:items-end w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-border/50">
                    <div className="text-center md:text-right">
                      {isDiscounted ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground line-through font-semibold">
                            ${parseFloat(product.price).toFixed(2)}
                          </span>
                          <span className="text-sm font-black text-primary">
                            ${parseFloat(product.sale_price).toFixed(2)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm font-black text-foreground">
                          ${parseFloat(product.price).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenQuickView(product)}
                        className="bg-secondary/30 text-foreground hover:bg-black hover:text-white border border-border/80 px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none cursor-pointer"
                      >
                        Quick View
                      </button>
                      <Link
                        href={`/shop/${product.slug}`}
                        className="bg-black text-white hover:bg-primary px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none flex items-center gap-1.5"
                      >
                        Explore <ShoppingBag size={11} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )
      )}

      {/* Load More Pagination Trigger */}
      {hasMore && (
        <div className="flex justify-center mt-12">
          <button
            onClick={() => fetchProducts(true)}
            disabled={isLoadingMore}
            className="luxury-btn-secondary px-8 py-3.5 text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="animate-spin" size={14} /> Loading...
              </>
            ) : (
              "Load More Collection"
            )}
          </button>
        </div>
      )}

      {/* FILTER SIDEBAR DRAWER OVERLAY */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-black z-40 cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.35 }}
              className="fixed top-0 left-0 bottom-0 w-full sm:w-96 bg-white z-50 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto no-scrollbar"
            >
              <div className="space-y-8">
                {/* Header */}
                <div className="flex justify-between items-center border-b border-border/30 pb-4">
                  <h3 className="font-brand-header text-sm tracking-widest font-extrabold uppercase text-foreground">
                    Filter Options
                  </h3>
                  <button
                    onClick={() => setIsFilterOpen(false)}
                    className="p-1 hover:text-primary transition-colors text-muted-foreground"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Filter Brand */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Luxury Brand</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full bg-secondary/15 border border-border/80 px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-primary text-foreground rounded-none cursor-pointer"
                  >
                    <option value="">All Brands</option>
                    <option value="Prada">Prada</option>
                    <option value="Gucci">Gucci</option>
                    <option value="Chanel">Chanel</option>
                    <option value="Burberry">Burberry</option>
                    <option value="Cartier">Cartier</option>
                  </select>
                </div>

                {/* Filter Price */}
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <span>Price Range Limit</span>
                    <span className="text-primary font-black">${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                    className="w-full accent-primary cursor-pointer h-1.5 bg-secondary rounded-none"
                  />
                  <div className="flex justify-between text-[9px] font-bold text-muted-foreground/60">
                    <span>$10</span>
                    <span>$1000</span>
                  </div>
                </div>

                {/* Filter Rating */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Minimum Rating</label>
                  <div className="flex flex-col gap-2">
                    {[5, 4, 3].map((stars) => (
                      <button
                        key={stars}
                        onClick={() => setSelectedRating(selectedRating === stars ? null : stars)}
                        className={`flex items-center gap-2 text-xs py-1.5 px-3 border transition-colors rounded-none ${
                          selectedRating === stars
                            ? "border-primary bg-primary/5 text-primary font-bold"
                            : "border-border/80 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <div className="flex gap-0.5 text-amber-500">
                          {Array(stars).fill(0).map((_, i) => (
                            <Star key={i} size={11} fill="currentColor" />
                          ))}
                          {Array(5 - stars).fill(0).map((_, i) => (
                            <Star key={i} size={11} className="text-muted-foreground/30" />
                          ))}
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-widest">& Up</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter Size */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Select Size</label>
                  <div className="flex flex-wrap gap-2">
                    {["S", "M", "L", "XL"].map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(selectedSize === sz ? "" : sz)}
                        className={`w-10 h-10 border transition-all text-xs font-bold flex items-center justify-center rounded-none ${
                          selectedSize === sz
                            ? "bg-primary border-primary text-white"
                            : "bg-white border-border/80 text-foreground hover:border-foreground"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter Color */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Select Color</label>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { name: "Black", code: "#000000" },
                      { name: "White", code: "#ffffff" },
                      { name: "Gold", code: "#d4af37" },
                      { name: "Brown", code: "#8b5a2b" },
                      { name: "Beige", code: "#f5f5dc" },
                    ].map((col) => (
                      <button
                        key={col.name}
                        onClick={() => setSelectedColor(selectedColor === col.name ? "" : col.name)}
                        className={`w-7 h-7 border rounded-full relative flex items-center justify-center transition-all ${
                          selectedColor === col.name ? "scale-110 border-primary" : "border-border/60"
                        }`}
                        style={{ backgroundColor: col.code }}
                        title={col.name}
                      >
                        {selectedColor === col.name && (
                          <Check
                            size={12}
                            className={col.name === "White" || col.name === "Beige" ? "text-black" : "text-white"}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Reset Action */}
              <div className="border-t border-border/30 pt-6 mt-10">
                <button
                  onClick={() => {
                    setMaxPrice(1000);
                    setSelectedRating(null);
                    setSelectedSize("");
                    setSelectedColor("");
                    setSelectedBrand("");
                    toast.success("Filters reset successfully!");
                  }}
                  className="w-full py-3.5 bg-black hover:bg-black/90 text-white font-brand-header tracking-widest text-[10px] uppercase border border-border/20 transition-all font-extrabold flex items-center justify-center"
                >
                  Clear All Filters
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* QUICK VIEW POPUP MODAL */}
      <AnimatePresence>
        {quickViewProduct && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewProduct(null)}
              className="fixed inset-0 bg-black z-40 cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-4xl bg-white text-foreground p-8 z-50 shadow-2xl overflow-y-auto no-scrollbar max-h-[85vh]"
            >
              <button
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-6 right-6 p-1.5 hover:text-primary transition-colors text-muted-foreground"
              >
                <X size={20} />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                
                {/* Left column: Image Gallery */}
                <div className="md:col-span-6 space-y-4">
                  <div className="aspect-[3/4] bg-secondary/30 overflow-hidden relative border border-border/40">
                    <img
                      src={selectedQuickViewImage}
                      alt={quickViewProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {quickViewProduct.images && quickViewProduct.images.length > 1 && (
                    <div className="flex gap-3 overflow-x-auto no-scrollbar">
                      {quickViewProduct.images.map((img: string, i: number) => (
                        <button
                          key={i}
                          onClick={() => setSelectedQuickViewImage(img)}
                          className={`w-16 h-20 bg-secondary border flex-shrink-0 ${
                            selectedQuickViewImage === img ? "border-primary" : "border-border/30"
                          }`}
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right column: Content Details */}
                <div className="md:col-span-6 space-y-6">
                  <div>
                    <span className="text-[9px] font-brand-header tracking-[0.25em] text-primary font-bold uppercase block mb-1">
                      {quickViewProduct.category?.name || "Luxury Wear"}
                    </span>
                    <h2 className="font-brand-header text-xl md:text-2xl font-black uppercase text-foreground leading-tight tracking-wider">
                      {quickViewProduct.name}
                    </h2>
                    
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className="flex text-amber-500 gap-0.5">
                        {Array(5).fill(0).map((_, i) => (
                          <Star key={i} size={13} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">(12 Verified Reviews)</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-xl font-extrabold text-foreground">
                      ${parseFloat(String(quickViewProduct.sale_price || quickViewProduct.price)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    {quickViewProduct.sale_price && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${parseFloat(String(quickViewProduct.price)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {quickViewProduct.description || "Indulge in our atelier edition. Rendered in clean profiles, heavy thread counts, and organic fabrics designed to survive through seasonal trends beautifully."}
                  </p>

                  <div className="open-fashion-divider !my-4">
                    <div className="open-fashion-divider-diamond" />
                  </div>

                  {/* Attributes swatches inside Quickview */}
                  <div className="space-y-4">
                    {/* Size Selector */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        <span>Select Size</span>
                        <span className="text-foreground">{quickViewAttributes.Size || "M"}</span>
                      </div>
                      <div className="flex gap-2">
                        {["S", "M", "L", "XL"].map((sz) => (
                          <button
                            key={sz}
                            onClick={() => setQuickViewAttributes({ ...quickViewAttributes, Size: sz })}
                            className={`w-9 h-9 border transition-all text-xs font-bold flex items-center justify-center rounded-none ${
                              quickViewAttributes.Size === sz
                                ? "bg-primary border-primary text-white"
                                : "bg-white border-border/80 text-foreground hover:border-foreground"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quantity selector & Add buttons */}
                  <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-border/80 bg-white">
                        <button
                          onClick={() => setQuickViewQuantity(Math.max(1, quickViewQuantity - 1))}
                          className="px-3.5 py-2 hover:bg-secondary/40 text-muted-foreground transition-colors"
                        >
                          -
                        </button>
                        <span className="px-4 text-xs font-bold text-foreground">{quickViewQuantity}</span>
                        <button
                          onClick={() => setQuickViewQuantity(quickViewQuantity + 1)}
                          className="px-3.5 py-2 hover:bg-secondary/40 text-muted-foreground transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={handleQuickViewAddToCart}
                        disabled={isAddingToCart || quickViewProduct.stock <= 0}
                        className="flex-1 py-3 bg-black hover:bg-black/95 text-white font-brand-header tracking-widest text-xs uppercase border border-border/20 transition-all font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isAddingToCart ? (
                          <>
                            <Loader2 className="animate-spin" size={14} /> Adding...
                          </>
                        ) : quickViewProduct.stock <= 0 ? (
                          "Out of Stock"
                        ) : (
                          "Add to Shopping Bag"
                        )}
                      </button>
                    </div>

                    <Link
                      href={`/shop/${quickViewProduct.slug}`}
                      onClick={() => setQuickViewProduct(null)}
                      className="block text-center text-[10px] font-bold uppercase tracking-widest text-primary hover:underline"
                    >
                      View Full Product Details Page &rarr;
                    </Link>
                  </div>

                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
