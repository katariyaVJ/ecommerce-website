"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ShoppingBag, Sparkles, ChevronRight, Search, Truck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import ProductCard from "@/components/ui/ProductCard";
import toast from "react-hot-toast";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [currentTestimonialIdx, setCurrentTestimonialIdx] = useState(0);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return toast.error("Please enter your email");
    setIsSubscribing(true);
    try {
      const response = await api.post("/newsletter", { email: newsletterEmail });
      toast.success(response.data.message || "Subscribed successfully!");
      setNewsletterEmail("");
    } catch (error: any) {
      toast.error(error.response?.data?.errors?.email?.[0] || "Subscription failed.");
    } finally {
      setIsSubscribing(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const recent = JSON.parse(localStorage.getItem("recently_viewed") || "[]");
      setRecentlyViewed(recent);
    }
  }, []);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const productsResponse = await api.get("/products");
        const productsData = productsResponse.data.data || productsResponse.data;
        setProducts(productsData);
        setFilteredProducts(productsData);

        const testimonialsResponse = await api.get("/testimonials");
        setTestimonials(testimonialsResponse.data);
      } catch (error) {
        console.error("Failed to load Home data from API", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  // Rotate testimonials automatically
  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentTestimonialIdx((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials]);

  useEffect(() => {
    if (activeTab === "All") {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(
        (p) => p.category?.name.toLowerCase().includes(activeTab.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [activeTab, products]);

  // Seed categories tabs list
  const tabs = ["All", "Apparel", "Bag", "Shoes", "Beauty"];

  const heroSlides = [
    {
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&q=80",
      title: "LUXURY FASHION",
      subtitle: "& ACCESSORIES",
      tagline: "Milan Atelier Collection 2026"
    },
    {
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80",
      title: "TIMELESS COUTURE",
      subtitle: "& BESPOKE CAPSULES",
      tagline: "Organic Combed Combed Cotton & Mulberry Silks"
    },
    {
      image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=80",
      title: "SEASONAL EDIT",
      subtitle: "& AUTUMN CAMPAIGNS",
      tagline: "Curated European Flax & Pebbled Leathers"
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(slideTimer);
  }, []);

  const instagramFeeds = [
    { url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80" },
    { url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80" },
    { url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80" },
    { url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=80" }
  ];

  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden bg-secondary/30">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-0"
          >
            <img 
              src={heroSlides[currentSlide].image} 
              className="w-full h-full object-cover object-center animate-fade-in"
              alt="Open Fashion luxury banner"
            />
            <div className="absolute inset-0 bg-black/25 z-10" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-20 max-w-3xl mx-auto text-center px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-[10px] text-white/80 font-bold uppercase tracking-[0.3em] mb-4">
                {heroSlides[currentSlide].tagline}
              </p>
              <h2 className="font-brand-header text-3xl md:text-5xl font-black text-white tracking-widest leading-tight uppercase">
                {heroSlides[currentSlide].title} <br />
                <span className="text-white/90 font-light">{heroSlides[currentSlide].subtitle}</span>
              </h2>
            </motion.div>
          </AnimatePresence>
          
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="open-fashion-divider my-6"
          >
            <div className="w-8 h-8 rounded-none border border-white/60 flex items-center justify-center rotate-45 bg-transparent mx-auto">
              <div className="w-2 h-2 bg-white rotate-45" />
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-8"
          >
            <Link 
              href="/shop" 
              className="inline-flex items-center gap-3 bg-white text-black px-8 py-3.5 text-[10px] font-bold uppercase tracking-widest hover:bg-black hover:text-white border border-transparent hover:border-white transition-all duration-300"
            >
              Explore Collection <ChevronRight size={14} />
            </Link>
          </motion.div>

          <div className="mt-8 max-w-md mx-auto">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const search = formData.get('search');
                if (search) window.location.href = `/shop?search=${encodeURIComponent(search as string)}`;
              }}
              className="flex items-center relative"
            >
              <input 
                type="text" 
                name="search"
                placeholder="Search products..." 
                className="w-full bg-white/10 backdrop-blur-md border border-white/30 text-white placeholder:text-white/70 px-4 py-3 text-xs focus:outline-none focus:border-white transition-colors"
                required
              />
              <button 
                type="submit" 
                className="absolute right-0 top-0 bottom-0 px-4 bg-white text-black hover:bg-black hover:text-white transition-colors flex items-center justify-center border border-white"
              >
                <Search size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2.5">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rotate-45 border transition-all duration-300 ${
                currentSlide === index ? "bg-white border-white scale-125" : "bg-transparent border-white/40"
              }`}
              title={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 2. New Arrivals Section */}
      <section className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center">
        <div className="text-center mb-6">
          <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
            NEW ARRIVAL
          </h2>
          <div className="open-fashion-divider">
            <div className="open-fashion-divider-diamond" />
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex justify-center gap-4 md:gap-8 border-b border-border/40 pb-4 mb-10 w-full max-w-xl">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-xs font-brand-header tracking-wider uppercase pb-2 transition-colors relative font-semibold ${
                activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div 
                  layoutId="activeTabIndicator" 
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary" 
                />
              )}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col">
                <div className="aspect-[3/4] bg-secondary/60 mb-4" />
                <div className="h-4 bg-secondary rounded w-1/3 mb-2" />
                <div className="h-6 bg-secondary rounded w-3/4 mb-2" />
                <div className="h-4 bg-secondary rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-secondary/10 border border-border/50 rounded-none w-full">
            <ShoppingBag className="mx-auto text-muted-foreground mb-4" size={36} />
            <h3 className="font-brand-header text-base font-bold mb-2">No Items in this Category</h3>
            <p className="text-xs text-muted-foreground mb-6">Our new fashion arrivals are dropping shortly.</p>
            <button
              onClick={() => setActiveTab("All")}
              className="luxury-btn-primary py-3.5 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full">
            <AnimatePresence mode="popLayout">
              {filteredProducts.slice(0, 8).map((product, i) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-6 w-full space-y-10">
        <div className="text-center">
          <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
            EXPLORE CATEGORIES
          </h2>
          <div className="open-fashion-divider">
            <div className="open-fashion-divider-diamond" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: "Apparel", count: "3 Products", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80", slug: "apparel" },
            { name: "Bags", count: "2 Products", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80", slug: "bag" },
            { name: "Shoes", count: "2 Products", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80", slug: "shoes" },
            { name: "Beauty", count: "2 Products", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80", slug: "beauty" }
          ].map((cat, idx) => (
            <Link
              key={idx}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-secondary border border-border/35 shadow-sm"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-6 text-white z-10">
                <h4 className="font-brand-header text-sm tracking-widest font-black uppercase">{cat.name}</h4>
                <p className="text-[10px] text-white/80 mt-1 font-semibold uppercase tracking-wider">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-6 w-full space-y-10">
        <div className="text-center">
          <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
            BEST SELLERS
          </h2>
          <div className="open-fashion-divider">
            <div className="open-fashion-divider-diamond" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col">
                <div className="aspect-[3/4] bg-secondary/60 mb-4" />
                <div className="h-4 bg-secondary rounded w-1/3 mb-2" />
                <div className="h-6 bg-secondary rounded w-3/4 mb-2" />
                <div className="h-4 bg-secondary rounded w-1/4" />
              </div>
            ))
          ) : (
            products.filter(p => p.is_featured).slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* 3. Luxury Collection / Campaign Banner */}
      <section className="bg-secondary/20 border-y border-border/40 py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="w-full md:w-1/2 rounded-none overflow-hidden aspect-[4/3] bg-secondary relative">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80"
              alt="Open Fashion campaign"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10" />
          </div>

          <div className="w-full md:w-1/2 space-y-6">
            <span className="text-[10px] font-brand-header tracking-[0.25em] text-primary font-bold">
              ESTABLISHED 2026
            </span>
            <h2 className="font-brand-header text-3xl md:text-5xl font-black text-foreground tracking-widest leading-tight uppercase">
              THE AUTUMN <br />
              <span className="font-brand-serif italic lowercase tracking-normal text-primary">campaign</span>
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
              Discover lightweight linens, clean tailored cuts, gold-trimmed hardware, and refined textures designed to last through seasons.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="luxury-btn-primary text-xs tracking-widest"
              >
                View Campaign <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Luxury Brand Logo Grid */}
      <section className="max-w-7xl mx-auto px-6 w-full text-center">
        <h3 className="font-brand-header text-xs tracking-[0.25em] text-muted-foreground uppercase mb-10">
          Our Partners
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center justify-items-center opacity-65">
          {["PRADA", "CARTIER", "GUCCI", "CHANEL", "BURBERRY", "TIFFANY"].map((brand) => (
            <span
              key={brand}
              className="font-brand-header text-base tracking-widest text-foreground font-black hover:opacity-100 transition-opacity"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-secondary/10 py-16 border-y border-border/30 text-center">
        <div className="max-w-3xl mx-auto px-6 space-y-6">
          <h2 className="font-brand-header text-xs tracking-[0.25em] text-muted-foreground uppercase font-bold">
            Customer Testimonials
          </h2>
          
          <div className="open-fashion-divider">
            <div className="open-fashion-divider-diamond" />
          </div>

          {testimonials.length > 0 ? (
            <div className="min-h-[120px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTestimonialIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-4"
                >
                  <p className="font-brand-serif italic text-base md:text-lg text-foreground max-w-2xl mx-auto leading-relaxed">
                    "{testimonials[currentTestimonialIdx].comment}"
                  </p>
                  <p className="text-[10px] uppercase tracking-widest font-extrabold text-primary">
                    {testimonials[currentTestimonialIdx].author} &mdash; {testimonials[currentTestimonialIdx].role || "Milan, IT"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-brand-serif italic text-base md:text-lg text-foreground max-w-2xl mx-auto leading-relaxed">
                "The level of craftsmanship and minimalist silhouette completely exceeded my expectations. Open Fashion represents boutique shopping at its peak."
              </p>
              <p className="text-[10px] uppercase tracking-widest font-extrabold text-primary">
                Charlotte B. &mdash; Paris, FR
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 w-full space-y-10">
          <div className="text-center">
            <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
              RECENTLY VIEWED
            </h2>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-6 w-full">
            {recentlyViewed.slice(0, 6).map((product) => (
              <div key={product.id} className="scale-95 hover:scale-100 transition-transform">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Follow Us Section */}
      <section className="max-w-7xl mx-auto px-6 w-full text-center space-y-10">
        <div>
          <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
            FOLLOW US
          </h2>
          <span className="text-xs font-brand-serif italic text-primary mt-1 block">#OpenFashion</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {instagramFeeds.map((feed, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative aspect-square overflow-hidden group bg-secondary"
            >
              <img
                src={feed.url}
                alt="Instagram feed"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <InstagramIcon className="text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5.5 Newsletter Section */}
      <section className="border-t border-border/50 bg-[#FAF7F2] overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left Side: Editorial Image */}
          <div className="hidden lg:block lg:col-span-5 h-[380px] relative overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80" 
              alt="Atelier Lifestyle" 
              className="w-full h-full object-cover grayscale opacity-90 transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-primary/5 mix-blend-overlay" />
          </div>
          {/* Right Side: Subscription Form */}
          <div className="col-span-1 lg:col-span-7 py-16 px-8 md:px-16 space-y-6 text-left">
            <span className="text-[12px] tracking-[0.3em] font-extrabold text-primary uppercase block">THE OPEN FASHION SOCIETY</span>
            <h2 className="font-brand-serif italic text-4xl md:text-5xl text-foreground font-light leading-tight">
              Elevate Your Everyday Wardrobe
            </h2>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed font-medium">
              Subscribe to receive private invitations to seasonal collections, zero-waste studio drops, and signature styling lookbooks curated by our designers.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2 pt-2 max-w-lg">
              <input 
                type="email" 
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="bg-white border border-border px-5 py-3.5 w-full text-sm focus:outline-none focus:border-primary text-foreground font-semibold rounded-none"
                required
              />
              <button 
                type="submit" 
                disabled={isSubscribing}
                className="bg-black hover:bg-primary text-white uppercase font-brand-header tracking-widest text-[12px] font-bold py-3.5 px-8 transition-all shrink-0 rounded-none cursor-pointer"
              >
                {isSubscribing ? "Subscribing..." : "Join Society"}
              </button>
            </form>
          </div>
        </div>
      </section>
 
      {/* 6. Brand Features */}
      <section className="bg-white py-16 px-6 border-t border-border/40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 divide-y md:divide-y-0 md:divide-x divide-border/60">
          {[
            { title: "Complimentary Delivery", desc: "Free premium express shipping globally on orders exceeding $150.", icon: <Truck size={20} className="text-primary" /> },
            { title: "Encrypted Transactions", desc: "Guaranteed safe checkout utilizing bank-grade secure payment protocols.", icon: <ShieldCheck size={20} className="text-primary" /> },
            { title: "Artisan Quality Guarantee", desc: "Every garment is certified authentic and inspected for quality at our Milan studio.", icon: <Sparkles size={20} className="text-primary" /> }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center space-y-4 px-4 py-6 md:py-0 first:pt-0 last:pb-0 md:first:pl-0 md:last:pr-0">
              <div className="w-12 h-12 rounded-none border border-border/80 flex items-center justify-center bg-[#FAF7F2] transition-colors hover:bg-primary/5">
                {item.icon}
              </div>
              <h4 className="font-brand-header text-[13px] tracking-[0.2em] font-extrabold uppercase text-foreground">{item.title}</h4>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
