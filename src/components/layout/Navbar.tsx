"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingCart, Heart, User, Search, Menu, X, Loader2, Sun, Moon, Mic, Bell, ArrowRightLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCompareStore } from "@/store/useCompareStore";
import { useCurrencyStore } from "@/store/useCurrencyStore";
import api from "@/lib/axios";
import CartDrawer from "../cart/CartDrawer";
import toast from "react-hot-toast";

const Navbar = () => {
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items, setCartOpen } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { items: compareItems } = useCompareStore();
  const { currencies, activeCurrency, setCurrency, fetchCurrencies } = useCurrencyStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  const totalCartItems = items.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    setMounted(true);
    const isDark = localStorage.getItem("theme") === "dark" || 
      (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    useWishlistStore.getState().syncWithBackend();
    useCartStore.getState().syncWithBackend();
    fetchCurrencies();

    // Fetch user if authenticated but not loaded in state
    const token = localStorage.getItem("auth_token");
    if (token && !useAuthStore.getState().user) {
      useAuthStore.getState().fetchUser();
    }
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (mounted && isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [mounted, isAuthenticated]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await api.get(`/products?search=${encodeURIComponent(searchQuery)}`);
        const data = response.data.data || response.data;
        setSearchResults(data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const startVoiceSearch = () => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        toast.error("Voice search is not supported in this browser.");
        return;
      }
      
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        toast.success("Listening... speak product keywords now.");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        toast.success(`Voice query: "${transcript}"`);
      };

      recognition.onerror = (err: any) => {
        console.error("Speech recognition error", err);
        setIsListening(false);
        toast.error("Voice search timed out or was cancelled.");
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Categories", href: "/categories" },
    { name: "New Arrivals", href: "/new-arrivals" },
  ];

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
        isScrolled 
          ? "bg-background/90 backdrop-blur-md border-b border-border py-3" 
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-7 h-7 bg-black text-white rounded-none flex items-center justify-center text-xs font-bold italic">
            O
          </div>
          <span className="font-brand-header text-sm tracking-widest text-foreground font-black">
            Open Fashion
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="font-brand-header text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors tracking-widest uppercase"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {mounted && currencies.length > 1 && (
            <select
              value={activeCurrency?.code || "USD"}
              onChange={(e) => setCurrency(e.target.value)}
              className="bg-transparent text-[10px] font-bold text-foreground focus:outline-none cursor-pointer uppercase mr-2"
            >
              {currencies.map(c => (
                <option key={c.code} value={c.code} className="text-black bg-white">{c.code}</option>
              ))}
            </select>
          )}

          <button 
            onClick={toggleDarkMode} 
            className="p-2 hover:bg-secondary/60 rounded-none transition-colors mr-1"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button 
            onClick={() => setIsSearchOpen(true)} 
            className="p-2 hover:bg-secondary/60 rounded-none transition-colors"
          >
            <Search size={18} />
          </button>
          
          {mounted && isAuthenticated && (
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} 
                className="p-2 hover:bg-secondary/60 rounded-none transition-colors relative"
                title="Notifications"
              >
                <Bell size={18} />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[8px] rounded-none flex items-center justify-center font-bold">
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>
              
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-white border border-border rounded-none shadow-lg z-50 p-4 text-xs max-h-96 overflow-y-auto no-scrollbar"
                  >
                    <div className="flex justify-between items-center border-b border-border pb-2 mb-2">
                      <span className="font-brand-header font-bold uppercase tracking-wider text-[9px]">Notifications</span>
                      {notifications.filter(n => !n.is_read).length > 0 && (
                        <button 
                          onClick={async () => {
                            for (const n of notifications.filter(n => !n.is_read)) {
                              await handleMarkAsRead(n.id);
                            }
                          }}
                          className="text-[8px] font-bold text-primary uppercase tracking-widest hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-muted-foreground text-center py-4 uppercase text-[9px] tracking-wider">No notifications yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {notifications.map((n) => (
                          <div 
                            key={n.id} 
                            onClick={() => handleMarkAsRead(n.id)}
                            className={cn(
                              "p-2 border border-border/40 cursor-pointer hover:bg-secondary/35 transition-colors relative rounded-none text-left",
                              !n.is_read && "bg-secondary/15 font-bold border-l-primary border-l-2"
                            )}
                          >
                            <div className="flex justify-between items-start mb-0.5">
                              <span className="font-extrabold text-[10px] text-foreground">{n.title}</span>
                              <span className="text-[8px] font-mono text-muted-foreground">{new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-muted-foreground text-[9px] leading-relaxed font-semibold">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <Link 
            href="/compare" 
            className="p-2 hover:bg-secondary/60 rounded-none transition-colors relative hidden sm:block"
            title="Compare Products"
          >
            <ArrowRightLeft size={18} />
            {mounted && compareItems.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[8px] rounded-none flex items-center justify-center font-bold">
                {compareItems.length}
              </span>
            )}
          </Link>
          <Link 
            href="/wishlist" 
            className="p-2 hover:bg-secondary/60 rounded-none transition-colors relative"
          >
            <Heart size={18} />
            {mounted && wishlistItems.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[8px] rounded-none flex items-center justify-center font-bold">
                {wishlistItems.length}
              </span>
            )}
          </Link>
          <button 
            onClick={() => setCartOpen(true)} 
            className="p-2 hover:bg-secondary/60 rounded-none transition-colors relative"
          >
            <ShoppingCart size={18} />
            {mounted && totalCartItems > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-primary-foreground text-[8px] rounded-none flex items-center justify-center font-bold">
                {totalCartItems}
              </span>
            )}
          </button>
          
          {mounted && isAuthenticated ? (
            <div className="flex items-center gap-3 ml-1">
              <Link
                href="/dashboard"
                className="w-7 h-7 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center text-[10px] font-bold uppercase transition-colors hover:bg-primary/30"
              >
                {user?.name.charAt(0)}
              </Link>
            </div>
          ) : (
            <Link href="/login" className="p-2 hover:bg-secondary/60 rounded-none transition-colors">
              <User size={18} />
            </Link>
          )}
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 hover:bg-secondary/60 rounded-none transition-colors ml-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-border overflow-hidden"
          >
            <div className="flex flex-col gap-4 p-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className="font-brand-header text-xs font-bold tracking-widest uppercase text-foreground hover:text-primary transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="flex items-center gap-4 pt-4 border-t border-border">
                <button 
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSearchOpen(true);
                  }}
                  className="flex items-center gap-2 font-brand-header text-[10px] font-bold tracking-wider text-muted-foreground uppercase"
                >
                  <Search size={16} /> Search Catalog
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <CartDrawer />

      {/* Search Modal Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-24 px-6">
            <motion.div
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              className="w-full max-w-2xl bg-white border border-border rounded-none p-6 shadow-md relative"
            >
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }}
                className="absolute top-6 right-6 p-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>

              <h3 className="font-brand-header text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Search Catalog</h3>

              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type product name, category, SKU..."
                  className="w-full bg-secondary/30 border border-border/80 py-3.5 pl-12 pr-12 focus:outline-none focus:border-primary text-xs rounded-none text-foreground font-semibold"
                  autoFocus
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                
                {/* Voice Search Mic Trigger Button */}
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:text-primary transition-all duration-300 ${
                    isListening ? "text-primary animate-pulse scale-110" : "text-muted-foreground hover:scale-105"
                  }`}
                  title="Voice Search"
                >
                  <Mic size={16} className={isListening ? "fill-primary" : ""} />
                </button>
              </div>

              {/* Matching products preview */}
              <div className="mt-6 space-y-3 max-h-80 overflow-y-auto pr-2 no-scrollbar">
                {isSearching ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground py-4 justify-center">
                    <Loader2 className="animate-spin text-primary" size={14} />
                    <span>Searching catalog...</span>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.map((product) => (
                      <Link
                        key={product.id}
                        href={`/shop/${product.slug}`}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="flex gap-4 items-center p-3 hover:bg-secondary/40 border border-transparent hover:border-border/60 transition-all rounded-none"
                      >
                        <div className="w-10 h-14 bg-secondary border border-border/40 shrink-0">
                          <img
                            src={product.images?.[0] || "/images/headphones.png"}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-foreground line-clamp-1 text-left">{product.name}</h4>
                          <span className="text-[9px] text-primary font-bold uppercase tracking-widest block text-left">{product.category?.name}</span>
                        </div>
                        <span className="ml-auto font-extrabold text-xs text-foreground">${parseFloat(product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </Link>
                    ))}
                    <Link
                      href={`/shop?search=${encodeURIComponent(searchQuery)}`}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="block text-center py-2.5 bg-primary text-primary-foreground font-brand-header text-[9px] font-bold uppercase tracking-widest hover:bg-primary/95 transition-all mt-4"
                    >
                      View All Search Results
                    </Link>
                  </div>
                ) : searchQuery.trim() !== "" ? (
                  <p className="text-[10px] font-bold text-muted-foreground py-4 text-center uppercase tracking-wider">No matching products found.</p>
                ) : null}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
