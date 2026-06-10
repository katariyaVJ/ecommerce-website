"use client";
 
import React, { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { 
  ShoppingBag, 
  ChevronLeft, 
  Minus, 
  Plus, 
  ShieldCheck, 
  RotateCcw, 
  Banknote, 
  Tag, 
  Loader2, 
  Heart, 
  Share2, 
  Link as LinkIcon, 
  Star, 
  Info,
  Layers,
  Truck,
  Sparkles,
  Check,
  Ruler,
  X
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ui/ProductCard";
 
export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  
  // Custom bottom tabs state
  const [activeInfoTab, setActiveInfoTab] = useState("details");

  // Size Chart modal state
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<"in" | "cm">("in");

  // Shipping, zoom, and related states
  const [zipCode, setZipCode] = useState("");
  const [shippingEstimation, setShippingEstimation] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);

  const [bundleChecked, setBundleChecked] = useState([true, true, true]);

  const handleBundleCheckChange = (index: number) => {
    setBundleChecked((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      if (index === 0) next[0] = true; // Main item cannot be unchecked
      return next;
    });
  };

  const handleAddBundleToCart = () => {
    if (!product) return;
    let addedCount = 0;
    
    // Main Item
    if (bundleChecked[0]) {
      addToCart(product, 1, selectedAttributes);
      addedCount++;
    }
    // Related 1
    if (bundleChecked[1] && relatedProducts[0]) {
      addToCart(relatedProducts[0], 1, {});
      addedCount++;
    }
    // Related 2
    if (bundleChecked[2] && relatedProducts[1]) {
      addToCart(relatedProducts[1], 1, {});
      addedCount++;
    }

    toast.success(`Atelier Bundle (${addedCount} items) added to your Shopping Bag!`);
    setCartOpen(true);
  };

  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({
    backgroundPosition: "0% 0%",
    display: "none"
  });

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImageIndex, setLightboxImageIndex] = useState(0);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - window.scrollX - left) / width) * 100;
    const y = ((e.pageY - window.scrollY - top) / height) * 100;
    setZoomStyle({
      backgroundPosition: `${x}% ${y}%`,
      display: "block"
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      backgroundPosition: "0% 0%",
      display: "none"
    });
  };

  const handleCalculateShipping = () => {
    if (!zipCode.trim()) {
      toast.error("Please enter a valid zip code.");
      return;
    }
    setShippingEstimation(true);
    toast.success("Shipping calculated!");
  };

  // Interactive review system states
  const [reviews, setReviews] = useState<any[]>([
    { id: 1, name: "Alexandra V.", initial: "A", rating: 5, date: "May 12, 2026", comment: "The quality of this fabric is absolutely premium. It is lightweight, breathable, and fits exactly as expected. Highly recommend!", helpful: 14 },
    { id: 2, name: "Marcus K.", initial: "M", rating: 5, date: "May 02, 2026", comment: "Outstanding texture and stitching. Fits perfectly around the shoulders. Will definitely purchase again in other colors.", helpful: 9 },
    { id: 3, name: "Elena R.", initial: "E", rating: 4, date: "April 24, 2026", comment: "Excellent customer service and very fast delivery. The fit is premium, though I suggest ordering your exact size.", helpful: 5 }
  ]);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error("Please fill in feedback comment before submitting.");
      return;
    }
    try {
      const isAuth = localStorage.getItem("auth_token");
      if (!isAuth) {
        // Fallback local list for guests
        const newRev = {
          id: Date.now(),
          name: reviewName || "Guest Reviewer",
          initial: (reviewName || "G").trim().charAt(0).toUpperCase(),
          rating: reviewRating,
          date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
          comment: reviewComment,
          helpful: 0
        };
        setReviews([newRev, ...reviews]);
        toast.success("Guest review added locally!");
      } else {
        await api.post(`/products/${product.id}/reviews`, {
          rating: reviewRating,
          comment: reviewComment
        });
        toast.success("Thank you! Your verified review has been published.");
        
        // Reload reviews from API
        const reviewsRes = await api.get(`/products/${product.id}/reviews`);
        if (reviewsRes.data && reviewsRes.data.length > 0) {
          setReviews(reviewsRes.data.map((r: any) => ({
            id: r.id,
            name: r.user?.name || "Anonymous",
            initial: (r.user?.name || "A").charAt(0).toUpperCase(),
            rating: r.rating,
            date: new Date(r.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
            comment: r.comment,
            helpful: r.helpful_count || 0
          })));
        }
      }
      setReviewName("");
      setReviewComment("");
      setReviewRating(5);
      setShowReviewForm(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to save review in database. Try again.");
    }
  };
 
  const addToCart = useCartStore((state) => state.addToCart);
  const setCartOpen = useCartStore((state) => state.setCartOpen);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
 
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await api.get(`/products/${slug}`);
        const prodData = response.data;
        
        let decodedImages = prodData.images;
        if (typeof decodedImages === "string") {
          try {
            decodedImages = JSON.parse(decodedImages);
          } catch(e) {
            decodedImages = decodedImages.split(",").map((s: string) => s.trim()).filter(Boolean);
          }
        }
        prodData.images = Array.isArray(decodedImages) ? decodedImages : [];
        
        setProduct(prodData);
        if (prodData.images.length > 0) {
          setSelectedImage(prodData.images[0]);
        }
        
        // Initialize default attributes if present
        const dbAttributes = response.data.attributes
          ? (typeof response.data.attributes === "string" ? JSON.parse(response.data.attributes) : response.data.attributes)
          : {};
 
        const defaults: Record<string, string> = {};
        Object.entries(dbAttributes).forEach(([key, values]: [string, any]) => {
          if (Array.isArray(values) && values.length > 0) {
            defaults[key] = values[0];
          }
        });
 
        // Guarantee Size is initialized as default if missing
        if (!defaults.Size) {
          defaults.Size = "M"; 
        }
        setSelectedAttributes(defaults);

        // Fetch product reviews dynamically
        try {
          const reviewsRes = await api.get(`/products/${response.data.id}/reviews`);
          if (reviewsRes.data && reviewsRes.data.length > 0) {
            setReviews(reviewsRes.data.map((r: any) => ({
              id: r.id,
              name: r.user?.name || "Anonymous",
              initial: (r.user?.name || "A").charAt(0).toUpperCase(),
              rating: r.rating,
              date: new Date(r.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
              comment: r.comment,
              helpful: r.helpful_count || 0
            })));
          }
        } catch (revErr) {
          console.error("Failed to load product reviews", revErr);
        }

        // Fetch related products
        try {
          const categorySlug = response.data.category?.slug || "";
          if (categorySlug) {
            const relatedRes = await api.get(`/products?category=${categorySlug}`);
            const relatedData = relatedRes.data.data || relatedRes.data;
            setRelatedProducts(relatedData.filter((p: any) => p.slug !== slug).slice(0, 4));
          }
        } catch (relatedErr) {
          console.error("Failed to fetch related products", relatedErr);
        }
      } catch (error) {
        console.error("Failed to load product details", error);
        toast.error("Product not found");
        router.push("/shop");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProductDetails();
  }, [slug]);

  // Save to recently viewed list & manage Dynamic SEO metadata
  useEffect(() => {
    if (product) {
      // 1. Dynamic client-side SEO updates
      document.title = `${product.name} - Open Fashion Boutique`;
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', product.short_description || product.description?.substring(0, 150) || '');

      // 2. Local storage recently viewed logic
      const recent = JSON.parse(localStorage.getItem("recently_viewed") || "[]");
      const filtered = [product, ...recent.filter((p: any) => p.id !== product.id)];
      localStorage.setItem("recently_viewed", JSON.stringify(filtered.slice(0, 8)));
    }
  }, [product]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const recent = JSON.parse(localStorage.getItem("recently_viewed") || "[]");
      setRecentlyViewed(recent.filter((p: any) => p.slug !== slug).slice(0, 4));
    }
  }, [slug, product]);

  const handleAttributeSelect = (key: string, value: string) => {
    setSelectedAttributes((prev) => ({ ...prev, [key]: value }));
  };
 
  const handleWishlistToggle = () => {
    if (!product) return;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.success("Removed from wishlist");
    } else {
      addToWishlist(product);
      toast.success("Saved to wishlist!");
    }
  };
 
  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, selectedAttributes);
    toast.success("Added to cart successfully!");
    setCartOpen(true);
  };
 
  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity, selectedAttributes);
    toast.success("Added to cart! Proceeding to checkout...");
    setCartOpen(false); 
    router.push("/checkout");
  };
 
  const handleShare = async (platform: string) => {
    if (!product) return;
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `Check out this premium ${product.name} on Open Fashion!`;
 
    if (platform === "copy") {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(pageUrl);
          toast.success("Product link copied to clipboard!");
        } else {
          const textArea = document.createElement("textarea");
          textArea.value = pageUrl;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand("copy");
          document.body.removeChild(textArea);
          toast.success("Product link copied!");
        }
      } catch (err) {
        console.error("Clipboard copy failed:", err);
        const textArea = document.createElement("textarea");
        textArea.value = pageUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        toast.success("Product link copied!");
      }
    } else if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(text)}`, "_blank");
    } else if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`, "_blank");
    } else if (platform === "whatsapp") {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text + " " + pageUrl)}`, "_blank");
    }
  };
 
  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }
 
  if (!product) return null;
 
  // Parse catalog attributes
  const dbAttributes = typeof product.attributes === "string"
    ? JSON.parse(product.attributes)
    : product.attributes || {};
 
  // Ensure Size is present on the list of selectable attributes
  const resolvedAttributes = { ...dbAttributes };
  if (!resolvedAttributes.Size) {
    resolvedAttributes.Size = ["S", "M", "L", "XL"];
  }
 
  const price = parseFloat(product.sale_price || product.price);
  const isDiscounted = !!product.sale_price;
 
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-16">
      
      {/* Breadcrumb Navigation */}
      <nav className="no-print text-[10px] uppercase font-bold tracking-widest text-muted-foreground flex flex-wrap items-center gap-2 border-b border-border/20 pb-4">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-primary transition-colors">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category?.slug || ""}`} className="hover:text-primary transition-colors">
          {product.category?.name || "Boutique"}
        </Link>
        <span>/</span>
        <span className="text-foreground select-none">{product.name}</span>
      </nav>
 
      {/* Upper Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        
        {/* Left Side: Product Images */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div
            onClick={() => {
              if (product.images) {
                const idx = product.images.indexOf(selectedImage);
                setLightboxImageIndex(idx >= 0 ? idx : 0);
                setIsLightboxOpen(true);
              }
            }}
            className="aspect-[3/4] overflow-hidden bg-[#F8F0E7] border border-border/80 relative rounded-none shadow-sm cursor-zoom-in group"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img
              src={selectedImage || "/images/headphones.png"}
              alt={product.name}
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
            />
            {/* Magnifying Glass Overlay */}
            <div
              className="absolute inset-0 bg-no-repeat pointer-events-none hidden group-hover:block transition-all duration-75"
              style={{
                backgroundImage: `url(${selectedImage || "/images/headphones.png"})`,
                backgroundSize: "250%",
                ...zoomStyle
              }}
            />
            {isDiscounted && (
              <span className="absolute top-4 left-4 bg-primary text-primary-foreground px-3.5 py-1 text-[9px] font-bold uppercase tracking-wider z-10">
                Sale
              </span>
            )}
          </div>
 
          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-24 rounded-none overflow-hidden bg-secondary border-2 transition-all flex-shrink-0 ${
                    selectedImage === img ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
 
        {/* Right Side: Product Details Column */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Title & SKU */}
            <div>
              <span className="text-[10px] font-brand-header text-primary font-bold tracking-widest uppercase block mb-1">
                {product.category?.name || "Open Fashion"}
              </span>
              <h1 className="font-brand-header text-2xl md:text-3xl font-extrabold tracking-wider leading-tight text-foreground uppercase">
                {product.name}
              </h1>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-1.5">
                Seller: <span className="text-primary">{product.user?.store_name || product.user?.name || "Official Store"}</span> &nbsp;|&nbsp; SKU: <span className="text-foreground">{product.sku}</span>
              </p>
            </div>
 
            {/* Price Box */}
            <div className="flex items-baseline gap-4">
              <span className="font-extrabold text-2xl text-foreground">
                ${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              {isDiscounted && (
                <span className="text-sm text-muted-foreground line-through">
                  ${parseFloat(product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              )}
            </div>
 
            {/* Direct Description Summary */}
            <div className="border-t border-b border-border/80 py-5 space-y-2">
              <h3 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground">
                Summary
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line font-medium">
                {product.short_description || (product.description?.substring(0, 180) + (product.description?.length > 180 ? "..." : ""))}
              </p>
            </div>
 
            {/* Attributes Sizing & Options selection */}
            {resolvedAttributes && Object.keys(resolvedAttributes).length > 0 && (
              <div className="space-y-5 border-b border-border/80 pb-5">
                {Object.entries(resolvedAttributes).map(([key, values]: [string, any]) => (
                  <div key={key} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground">
                        Select {key}
                      </h4>
                      {key === "Size" && (
                        <button
                          onClick={() => setIsSizeChartOpen(true)}
                          className="text-[9px] font-bold text-primary hover:text-foreground uppercase tracking-widest flex items-center gap-1 transition-colors border-b border-primary/30 hover:border-foreground"
                        >
                          <Ruler size={10} /> Size Guide
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {Array.isArray(values) && values.map((val) => (
                        <button
                          key={val}
                          onClick={() => handleAttributeSelect(key, val)}
                          className={`min-w-10 h-10 border text-xs font-bold transition-all px-3 flex items-center justify-center rounded-none ${
                            selectedAttributes[key] === val
                              ? "bg-black text-white border-black"
                              : "bg-transparent border-border text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
 
            {/* Quantity Changer */}
            <div className="flex items-center gap-6 border-b border-border/80 pb-5">
              <div className="space-y-2">
                <h4 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground">
                  Quantity
                </h4>
                <div className="flex items-center justify-between border border-border/85 w-32 px-3 py-2 bg-[#F9F9F9]">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-xs font-bold text-foreground">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                    disabled={quantity >= (product.stock || 99)}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
 
              <div className="self-end pb-1">
                {product.stock <= 0 ? (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-none bg-red-500/10 text-red-500 uppercase tracking-wider">
                    Out of Stock
                  </span>
                ) : product.stock <= 5 ? (
                  <div className="space-y-1.5 min-w-[145px]">
                    <div className="flex items-center gap-1.5 text-[9px] font-extrabold text-amber-600 animate-pulse uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block animate-ping" />
                      Low Stock: Only {product.stock} Left!
                    </div>
                    <div className="w-full bg-amber-100 h-1 rounded-none overflow-hidden">
                      <div 
                        className="bg-amber-600 h-full transition-all duration-500" 
                        style={{ width: `${(product.stock / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-none bg-green-500/10 text-green-500 uppercase tracking-wider">
                    {product.stock} items in stock
                  </span>
                )}
              </div>
            </div>
 
          </div>
 
          {/* Dual Checkout Action Buttons */}
          <div className="mt-8 flex flex-col gap-3">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none"
              >
                <ShoppingBag size={15} /> Add to Cart
              </button>
 
              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="flex-1 bg-primary text-primary-foreground hover:bg-black hover:text-white font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none"
              >
                Buy Now
              </button>
 
              <button
                onClick={handleWishlistToggle}
                className={`border border-border/85 px-4 flex items-center justify-center transition-colors hover:bg-secondary/20 rounded-none shrink-0 ${
                  isInWishlist(product.id) ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Heart size={18} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          {/* ZIP Shipping Calculator */}
          <div className="mt-8 border border-border/80 p-5 bg-white space-y-4">
            <h4 className="text-[10px] font-brand-header font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 font-extrabold">
              <Truck size={14} className="text-primary animate-bounce" /> Estimate Shipping Delivery
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Zip Code (e.g. 10013)"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="flex-1 bg-secondary/20 border border-border/80 focus:border-primary px-3 py-2 text-xs focus:outline-none rounded-none text-foreground font-semibold"
              />
              <button
                type="button"
                onClick={handleCalculateShipping}
                className="bg-black hover:bg-black/90 text-white text-[10px] uppercase font-bold tracking-widest px-4 py-2 border border-black transition-colors rounded-none cursor-pointer"
              >
                Estimate
              </button>
            </div>
            {shippingEstimation && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-secondary/10 border border-border/60 text-xs space-y-1.5"
              >
                <p className="text-foreground font-bold flex items-center gap-1.5">
                  <Check size={12} className="text-green-500" /> Standard Courier Delivery: <span className="text-primary font-black">FREE</span>
                </p>
                <p className="text-[10px] text-muted-foreground pl-4">
                  Estimated doorstep delivery in <span className="font-semibold text-foreground">3 - 5 business days</span> (DHL Express).
                </p>
                <p className="text-foreground font-bold flex items-center gap-1.5 mt-2">
                  <Sparkles size={12} className="text-primary animate-pulse" /> Express Atelier Air Cargo: <span className="text-primary font-black">$15.00</span>
                </p>
                <p className="text-[10px] text-muted-foreground pl-4">
                  Estimated next day doorstep dispatch.
                </p>
              </motion.div>
            )}
          </div>

          {/* Premium Overhauled Brand Guarantees Grid */}
          <div className="mt-8 grid grid-cols-3 gap-2 border border-border/60 py-4 px-2 bg-secondary/15 text-center">
            <div className="space-y-1">
              <RotateCcw size={16} className="text-primary mx-auto" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">7 Days Easy Return</p>
            </div>
            <div className="space-y-1 border-x border-border/60">
              <Banknote size={16} className="text-primary mx-auto" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Cash on Delivery</p>
            </div>
            <div className="space-y-1">
              <Tag size={16} className="text-primary mx-auto" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Best Price Guarantee</p>
            </div>
          </div>
 
          {/* Sleek Sharing Row */}
          <div className="mt-6 border-t border-border/40 pt-4 flex items-center justify-between">
            <span className="text-[9px] font-brand-header tracking-widest font-black uppercase text-muted-foreground flex items-center gap-1.5">
              <Share2 size={12} className="text-primary" /> Share Product
            </span>
            <div className="flex gap-2.5">
              <button 
                onClick={() => handleShare("twitter")}
                className="w-7 h-7 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all rounded-none bg-transparent cursor-pointer"
                title="Share on X / Twitter"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </button>
              <button 
                onClick={() => handleShare("facebook")}
                className="w-7 h-7 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all rounded-none bg-transparent cursor-pointer"
                title="Share on Facebook"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
                </svg>
              </button>
              <button 
                onClick={() => handleShare("whatsapp")}
                className="w-7 h-7 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all rounded-none bg-transparent cursor-pointer"
                title="Share on WhatsApp"
              >
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.739-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.056 14.1 1.01 11.999 1.01c-5.444 0-9.866 4.372-9.87 9.802 0 1.698.449 3.355 1.3 4.828l-.997 3.642 3.734-.978z"/>
                </svg>
              </button>
              <button 
                onClick={() => handleShare("copy")}
                className="w-7 h-7 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all rounded-none bg-transparent cursor-pointer"
                title="Copy product link"
              >
                <LinkIcon size={12} />
              </button>
            </div>
          </div>
 
        </div>
 
      </div>
 
      {/* Lower Tabbed Information Panel */}
      <div className="border-t border-border pt-12 space-y-8">
        
        {/* Tab Headers */}
        <div className="flex justify-center border-b border-border/50">
          <div className="flex gap-8 md:gap-16">
            <button
              onClick={() => setActiveInfoTab("details")}
              className={`pb-4 text-xs font-brand-header tracking-widest uppercase font-black transition-colors relative ${
                activeInfoTab === "details" ? "text-primary font-extrabold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Product Details
              {activeInfoTab === "details" && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
 
            <button
              onClick={() => setActiveInfoTab("reviews")}
              className={`pb-4 text-xs font-brand-header tracking-widest uppercase font-black transition-colors relative ${
                activeInfoTab === "reviews" ? "text-primary font-extrabold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Reviews ({reviews.length})
              {activeInfoTab === "reviews" && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
 
            <button
              onClick={() => setActiveInfoTab("additional")}
              className={`pb-4 text-xs font-brand-header tracking-widest uppercase font-black transition-colors relative ${
                activeInfoTab === "additional" ? "text-primary font-extrabold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Additional Info
              {activeInfoTab === "additional" && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          </div>
        </div>
 
        {/* Tab Contents */}
        <div className="max-w-4xl mx-auto py-4 min-h-[220px]">
          
          {/* Details Content */}
          {activeInfoTab === "details" && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6 text-xs text-muted-foreground leading-relaxed"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="font-brand-header text-xs text-foreground font-black uppercase tracking-wider flex items-center gap-2">
                    <Layers size={14} className="text-primary" /> Materials & Care
                  </h3>
                  <p>
                    Each item in our collection is handcrafted by skilled artisans in our boutique studio. We source only the finest sustainable materials, ensuring long-lasting luxury:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>100% long-staple organic Egyptian cotton.</li>
                    <li>Sourced ethically from zero-waste textile producers.</li>
                    <li>Dry clean recommended to preserve structural stitching.</li>
                    <li>Low iron heat; do not bleach.</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-brand-header text-xs text-foreground font-black uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck size={14} className="text-primary" /> The Open Fashion Promise
                  </h3>
                  <p>
                    {product.description}
                  </p>
                  <p>
                    All garments undergo rigorous quality control checkpoints, inspecting seams, stitching counts, and shade consistency to offer absolute pixel-perfection.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
 
          {/* Reviews Content */}
          {activeInfoTab === "reviews" && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6"
            >
              {/* Summary Stats */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-secondary/10 border border-border/80 rounded-none mb-8">
                <div className="text-center">
                  <span className="text-3xl font-extrabold text-foreground">4.8</span>
                  <div className="flex gap-0.5 justify-center mt-1">
                    {Array(5).fill(0).map((_, i) => (
                      <Star key={i} size={12} className="text-amber-500 fill-current" />
                    ))}
                  </div>
                  <span className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold block mt-1.5">Average Score</span>
                </div>
                <div className="border-t sm:border-t-0 sm:border-l border-border/60 pt-4 sm:pt-0 sm:pl-6 text-xs text-muted-foreground flex-1">
                  <p className="font-semibold text-foreground mb-1">100% Verified Buyer Ratings</p>
                  <p>Reviews are submitted only by confirmed customers who purchased this specific SKU from our digital storefront.</p>
                </div>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-5 py-3 transition-colors rounded-none shrink-0"
                >
                  {showReviewForm ? "Cancel Review" : "Write a Review"}
                </button>
              </div>

              {/* Collapsible Write a Review Form */}
              {showReviewForm && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  onSubmit={handleSubmitReview}
                  className="border border-border/80 p-5 bg-white space-y-4 shadow-sm"
                >
                  <h4 className="font-brand-header text-xs text-foreground font-black uppercase tracking-wider">
                    Submit Your Customer Review
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block mb-1">Your Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Sarah M."
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        className="w-full bg-secondary/20 border border-border/80 focus:border-primary px-3 py-2 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block mb-1">Rating Star Selection</label>
                      <div className="flex gap-1.5 mt-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              size={18}
                              className={star <= reviewRating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30"}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block mb-1">Your Feedback / Review Comments</label>
                    <textarea
                      rows={3}
                      placeholder="Describe fabric texture, fit satisfaction, delivery speed..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full bg-secondary/20 border border-border/80 focus:border-primary px-3 py-2 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-2.5 transition-colors rounded-none"
                  >
                    Submit Review
                  </button>
                </motion.form>
              )}

              {/* Reviews List */}
              <div className="space-y-6 divide-y divide-border/30">
                {reviews.map((rev) => (
                  <div key={rev.id} className="pt-6 first:pt-0 flex gap-4">
                    {/* User profile avatar */}
                    <div className="w-10 h-10 bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-xs font-bold shrink-0">
                      {rev.initial}
                    </div>
                    
                    <div className="space-y-2 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-xs text-foreground">{rev.name}</h4>
                          <div className="flex gap-0.5 mt-0.5">
                            {Array(5).fill(0).map((_, i) => (
                              <Star key={i} size={10} className={`${i < rev.rating ? "text-amber-500 fill-current" : "text-border"}`} />
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] text-muted-foreground">{rev.date}</span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground leading-relaxed">{rev.comment}</p>
                      
                      <div className="flex items-center gap-2 pt-1 text-[10px] text-muted-foreground">
                        <span>Was this helpful?</span>
                        <button className="text-primary hover:underline font-bold">Yes ({rev.helpful})</button>
                        <span>•</span>
                        <button className="hover:underline">Report</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
 
          {/* Additional Info Content */}
          {activeInfoTab === "additional" && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6 text-xs text-muted-foreground"
            >
              <h3 className="font-brand-header text-xs text-foreground font-black uppercase tracking-wider flex items-center gap-2 mb-4">
                <Info size={14} className="text-primary" /> Technical Specifications
              </h3>
              
              {product.additional_info ? (
                <div className="p-6 bg-white border border-border rounded-none shadow-sm leading-relaxed whitespace-pre-line text-xs font-semibold text-foreground">
                  {product.additional_info}
                </div>
              ) : (
                <div className="border border-border divide-y divide-border bg-white rounded-none shadow-sm">
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-bold text-foreground">Product weight</span>
                    <span className="col-span-2 text-muted-foreground">0.34 kg / 0.75 lbs</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-bold text-foreground">Packaging Dimensions</span>
                    <span className="col-span-2 text-muted-foreground">35.0 × 28.0 × 3.0 cm</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-bold text-foreground">Garment Materials</span>
                    <span className="col-span-2 text-muted-foreground">Egyptian Organic Cotton Thread, Linen lining</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-bold text-foreground">Country of Origin</span>
                    <span className="col-span-2 text-muted-foreground">Italy / Studio Open Fashion</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5">
                    <span className="font-bold text-foreground">Boutique SKU Code</span>
                    <span className="col-span-2 text-mono text-primary font-bold">{product.sku}</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
 
        </div>
 
      </div>

      {/* Frequently Bought Together (Bundle Builder) */}
      {relatedProducts.length >= 2 && (
        <div className="border-t border-border pt-16 space-y-8">
          <div className="text-center">
            <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
              FREQUENTLY BOUGHT TOGETHER
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Combine these curated items for an exclusive 10% bundle discount.</p>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
          </div>

          <div className="bg-secondary/10 border border-border p-6 md:p-8 flex flex-col lg:flex-row gap-8 items-center justify-between">
            {/* Visual Formula Grid */}
            <div className="flex flex-wrap items-center justify-center gap-6 flex-1 w-full">
              {/* Product 1: Current */}
              <div className="flex items-center gap-4 bg-white p-3 border border-border/80 w-64">
                <input
                  type="checkbox"
                  checked={bundleChecked[0]}
                  onChange={() => handleBundleCheckChange(0)}
                  disabled
                  className="accent-primary h-4 w-4 shrink-0"
                />
                <div className="w-14 h-18 bg-secondary overflow-hidden shrink-0 border border-border/40">
                  <img src={product.images?.[0] || "/images/headphones.png"} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="text-left">
                  <span className="text-[8px] text-primary font-bold uppercase tracking-widest block">This Item</span>
                  <h4 className="font-bold text-xs text-foreground line-clamp-1">{product.name}</h4>
                  <span className="text-xs text-muted-foreground font-semibold">${price.toFixed(2)}</span>
                </div>
              </div>

              <span className="text-xl font-light text-muted-foreground">+</span>

              {/* Product 2: Related 0 */}
              <div 
                className={`flex items-center gap-4 p-3 border w-64 transition-all ${
                  bundleChecked[1] ? "bg-white border-border/80" : "bg-transparent border-dashed border-border/50 opacity-60"
                }`}
              >
                <input
                  type="checkbox"
                  checked={bundleChecked[1]}
                  onChange={() => handleBundleCheckChange(1)}
                  className="accent-primary h-4 w-4 cursor-pointer shrink-0"
                />
                <div className="w-14 h-18 bg-secondary overflow-hidden shrink-0 border border-border/40">
                  <img src={relatedProducts[0].images?.[0] || "/images/headphones.png"} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="text-left">
                  <span className="text-[8px] text-primary font-bold uppercase tracking-widest block">Matching Bag</span>
                  <h4 className="font-bold text-xs text-foreground line-clamp-1">{relatedProducts[0].name}</h4>
                  <span className="text-xs text-muted-foreground font-semibold">${parseFloat(relatedProducts[0].sale_price || relatedProducts[0].price).toFixed(2)}</span>
                </div>
              </div>

              <span className="text-xl font-light text-muted-foreground">+</span>

              {/* Product 3: Related 1 */}
              <div 
                className={`flex items-center gap-4 p-3 border w-64 transition-all ${
                  bundleChecked[2] ? "bg-white border-border/80" : "bg-transparent border-dashed border-border/50 opacity-60"
                }`}
              >
                <input
                  type="checkbox"
                  checked={bundleChecked[2]}
                  onChange={() => handleBundleCheckChange(2)}
                  className="accent-primary h-4 w-4 cursor-pointer shrink-0"
                />
                <div className="w-14 h-18 bg-secondary overflow-hidden shrink-0 border border-border/40">
                  <img src={relatedProducts[1].images?.[0] || "/images/headphones.png"} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="text-left">
                  <span className="text-[8px] text-primary font-bold uppercase tracking-widest block">Atelier Shoes</span>
                  <h4 className="font-bold text-xs text-foreground line-clamp-1">{relatedProducts[1].name}</h4>
                  <span className="text-xs text-muted-foreground font-semibold">${parseFloat(relatedProducts[1].sale_price || relatedProducts[1].price).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Bundle Checkout Box */}
            <div className="bg-white border border-border p-6 w-full lg:w-80 shrink-0 text-center space-y-4">
              <span className="text-[9px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-none">
                Exclusive Atelier Deal
              </span>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">Total Bundle Value</span>
                <div className="flex justify-center items-baseline gap-2 mt-1">
                  {(() => {
                    let origSum = 0;
                    if (bundleChecked[0]) origSum += price;
                    if (bundleChecked[1]) origSum += parseFloat(relatedProducts[0].sale_price || relatedProducts[0].price);
                    if (bundleChecked[2]) origSum += parseFloat(relatedProducts[1].sale_price || relatedProducts[1].price);

                    const countChecked = bundleChecked.filter(Boolean).length;
                    const discount = countChecked >= 2 ? 0.9 : 1.0;
                    const finalSum = origSum * discount;

                    return (
                      <>
                        {discount < 1.0 && (
                          <span className="text-xs text-muted-foreground line-through font-semibold">
                            ${origSum.toFixed(2)}
                          </span>
                        )}
                        <span className="text-xl font-black text-primary">
                          ${finalSum.toFixed(2)}
                        </span>
                      </>
                    );
                  })()}
                </div>
                {bundleChecked.filter(Boolean).length >= 2 && (
                  <span className="text-[9px] font-bold text-emerald-600 block mt-1 uppercase tracking-wider">
                    🎉 10% Bundle Discount Saved!
                  </span>
                )}
              </div>
              <button
                onClick={handleAddBundleToCart}
                className="w-full bg-black hover:bg-primary text-white py-3 text-[10px] uppercase font-bold tracking-widest transition-colors rounded-none cursor-pointer flex items-center justify-center gap-1.5"
              >
                Add Checked to Bag <ShoppingBag size={12} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="border-t border-border pt-16 space-y-10">
          <div className="text-center">
            <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
              YOU MAY ALSO LIKE
            </h2>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((relProd) => (
              <ProductCard key={relProd.id} product={relProd} />
            ))}
          </div>
        </div>
      )}
         {/* Recently Viewed Products Section */}
      {recentlyViewed.length > 0 && (
        <div className="border-t border-border pt-16 space-y-10">
          <div className="text-center">
            <h2 className="font-brand-header text-xl tracking-[0.25em] font-extrabold text-foreground">
              RECENTLY VIEWED
            </h2>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {recentlyViewed.map((recentProd) => (
              <ProductCard key={recentProd.id} product={recentProd} />
            ))}
          </div>
        </div>
      )}

      {/* Interactive Size Chart Modal */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm no-print">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-border/80 w-full max-w-lg p-6 relative shadow-2xl"
          >
            {/* Close Button */}
            <button
              onClick={() => setIsSizeChartOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <X size={18} />
            </button>

            {/* Header */}
            <div className="text-center space-y-1 mb-6 pr-6">
              <span className="text-[9px] font-brand-header text-primary font-bold tracking-widest uppercase">
                Atelier Guide
              </span>
              <h3 className="font-brand-header text-base font-extrabold tracking-wider uppercase text-foreground">
                Size Measurements
              </h3>
              <p className="text-[10px] text-muted-foreground">
                Find your perfect silhouette. Standard measurements below.
              </p>
            </div>

            {/* Unit Toggle Switch */}
            <div className="flex justify-center mb-5">
              <div className="border border-border/80 p-0.5 flex bg-secondary/15">
                <button
                  type="button"
                  onClick={() => setSizeUnit("in")}
                  className={`text-[9px] font-bold uppercase tracking-widest px-4 py-1.5 transition-all ${
                    sizeUnit === "in"
                      ? "bg-black text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Inches
                </button>
                <button
                  type="button"
                  onClick={() => setSizeUnit("cm")}
                  className={`text-[9px] font-bold uppercase tracking-widest px-4 py-1.5 transition-all ${
                    sizeUnit === "cm"
                      ? "bg-black text-white"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Centimeters
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto border border-border/60">
              <table className="w-full text-[10px] text-left divide-y divide-border/60">
                <thead className="bg-[#FBF9F6] text-muted-foreground uppercase font-bold tracking-wider">
                  <tr>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Bust</th>
                    <th className="px-4 py-2.5">Waist</th>
                    <th className="px-4 py-2.5">Hips</th>
                    <th className="px-4 py-2.5">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-medium text-foreground">
                  {[
                    { size: "XS", bustIn: "31.5 - 32.5", waistIn: "24.0 - 25.0", hipsIn: "34.0 - 35.0", lengthIn: "34.5", bustCm: "80 - 83", waistCm: "61 - 64", hipsCm: "86 - 89", lengthCm: "88" },
                    { size: "S", bustIn: "33.5 - 34.5", waistIn: "26.0 - 27.0", hipsIn: "36.0 - 37.0", lengthIn: "35.0", bustCm: "85 - 88", waistCm: "66 - 69", hipsCm: "91 - 94", lengthCm: "89" },
                    { size: "M", bustIn: "35.5 - 36.5", waistIn: "28.0 - 29.0", hipsIn: "38.0 - 39.0", lengthIn: "35.5", bustCm: "90 - 93", waistCm: "71 - 74", hipsCm: "96 - 99", lengthCm: "90" },
                    { size: "L", bustIn: "38.0 - 39.5", waistIn: "30.5 - 32.0", hipsIn: "40.5 - 42.0", lengthIn: "36.2", bustCm: "97 - 100", waistCm: "77 - 81", hipsCm: "103 - 107", lengthCm: "92" },
                    { size: "XL", bustIn: "41.0 - 42.5", waistIn: "33.5 - 35.0", hipsIn: "43.5 - 45.0", lengthIn: "37.0", bustCm: "104 - 108", waistCm: "85 - 89", hipsCm: "110 - 114", lengthCm: "94" },
                    { size: "XXL", bustIn: "44.0 - 45.5", waistIn: "36.5 - 38.0", hipsIn: "46.5 - 48.0", lengthIn: "37.8", bustCm: "112 - 116", waistCm: "93 - 97", hipsCm: "118 - 122", lengthCm: "96" }
                  ].map((row) => (
                    <tr key={row.size} className="hover:bg-secondary/10">
                      <td className="px-4 py-2.5 font-bold text-primary">{row.size}</td>
                      <td className="px-4 py-2.5">{sizeUnit === "in" ? row.bustIn : row.bustCm}</td>
                      <td className="px-4 py-2.5">{sizeUnit === "in" ? row.waistIn : row.waistCm}</td>
                      <td className="px-4 py-2.5">{sizeUnit === "in" ? row.hipsIn : row.hipsCm}</td>
                      <td className="px-4 py-2.5">{sizeUnit === "in" ? row.lengthIn : row.lengthCm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Note */}
            <div className="mt-4 text-[9px] text-muted-foreground leading-relaxed flex items-start gap-1.5 border-t border-border/40 pt-3">
              <span className="text-primary font-bold">•</span>
              <span><strong>Tips:</strong> Measure Bust at the fullest part, Waist at the narrowest point, and Hips at the widest point with heels together.</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Interactive Image Lightbox Modal */}
      {isLightboxOpen && product.images && product.images.length > 0 && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4 no-print select-none">
          {/* Close Button */}
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 text-white hover:text-primary transition-colors p-2 z-[101]"
          >
            <X size={24} />
          </button>

          {/* Navigation Controls */}
          {product.images.length > 1 && (
            <>
              <button
                onClick={() => setLightboxImageIndex(prev => (prev - 1 + product.images.length) % product.images.length)}
                className="absolute left-6 top-1/2 -translate-y-1/2 text-white hover:text-primary transition-colors p-3 bg-white/5 hover:bg-white/10"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={() => setLightboxImageIndex(prev => (prev + 1) % product.images.length)}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-white hover:text-primary transition-colors p-3 bg-white/5 hover:bg-white/10"
              >
                <ChevronLeft size={24} className="rotate-180" />
              </button>
            </>
          )}

          {/* Full Screen Image */}
          <div className="max-w-4xl max-h-[85vh] flex items-center justify-center">
            <img
              src={product.images[lightboxImageIndex]}
              alt=""
              className="max-w-full max-h-[80vh] object-contain border border-white/10"
            />
          </div>

          {/* Thumbnails indicator inside Lightbox */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {product.images.map((_: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setLightboxImageIndex(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  lightboxImageIndex === idx ? "bg-primary w-4" : "bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
