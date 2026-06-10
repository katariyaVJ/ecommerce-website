"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      const api = (await import("@/lib/axios")).default;
      await api.post("/newsletter", { email });
      toast.success("Successfully subscribed to Open Fashion newsletters!");
      setEmail("");
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 422) {
        toast.error("This email is already subscribed!");
      } else {
        toast.error("Failed to subscribe. Please try again later.");
      }
    }
  };

  const supportLinks = [
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "FAQs", href: "/faqs" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Privacy Policy", href: "/privacy" },
  ];

  return (
    <footer className="relative bg-[#FAF7F2] border-t border-border/50 pt-1 pb-8 px-6 md:px-12 text-foreground font-sans z-10">
      
      {/* Overlapping Atelier Circle Badge */}
      <div className="relative -top-12 flex justify-center mb-0">
        <div className="w-24 h-24 rounded-full border border-border/80 bg-[#FAF7F2] flex flex-col items-center justify-center text-center shadow-[0_4px_12px_rgba(0,0,0,0.03)] z-20">
          <div className="w-8 h-8 bg-black text-white flex items-center justify-center text-xs font-bold italic rounded-full mb-1">O</div>
          <span className="text-[8px] tracking-[0.25em] font-extrabold text-foreground uppercase">Atelier</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto -mt-6 space-y-12">
        
        {/* Horizontal Navigation Link Bar */}
        <div className="border-y border-border/70 py-5 flex flex-wrap justify-center items-center gap-x-8 gap-y-3 text-[11px] font-extrabold tracking-[0.25em] text-foreground/90 uppercase font-brand-header">
          <Link href="/about" className="hover:text-primary transition-colors">About Us</Link>
          <span className="text-border/60 hidden sm:inline text-xs">|</span>
          <Link href="/shop" className="hover:text-primary transition-colors">Collections</Link>
          <span className="text-border/60 hidden sm:inline text-xs">|</span>
          <Link href="/contact" className="hover:text-primary transition-colors">Atelier Consultations</Link>
          <span className="text-border/60 hidden sm:inline text-xs">|</span>
          <Link href="/faqs" className="hover:text-primary transition-colors">Client Support</Link>
          <span className="text-border/60 hidden sm:inline text-xs">|</span>
          <Link href="/terms" className="hover:text-primary transition-colors">Shipping & Policies</Link>
        </div>

        {/* 3-Column Detailed Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-sm font-medium text-muted-foreground/90">
          
          {/* Column 1: Contact */}
          <div className="space-y-4 md:border-r border-border/60 py-2">
            <h4 className="text-[12px] uppercase font-bold tracking-[0.2em] text-foreground font-brand-header">Contact</h4>
            <div className="space-y-2.5 font-sans">
              <p className="hover:text-primary transition-colors">
                <a href="tel:+390276001234" className="text-sm">+39 02 7600 1234</a>
              </p>
              <p className="hover:text-primary transition-colors">
                <a href="mailto:concierge@openfashion.com" className="text-sm">concierge@openfashion.com</a>
              </p>
              <p className="leading-relaxed mt-2 text-muted-foreground/80 font-normal text-xs">
                Via Della Spiga 12<br />
                Milano, Italy 20121
              </p>
            </div>
          </div>

          {/* Column 2: Our Promise */}
          <div className="space-y-4 md:border-r border-border/60 py-2 px-4">
            <h4 className="text-[12px] uppercase font-bold tracking-[0.2em] text-foreground font-brand-header">Our Promise</h4>
            <div className="space-y-4 font-sans text-left max-w-xs mx-auto text-muted-foreground/85">
              <div className="text-[12px] leading-relaxed">
                <h5 className="text-foreground font-bold tracking-wider uppercase text-[10.5px] mb-0.5">Complimentary Shipping</h5>
                <p>Enjoy free premium express shipping worldwide on all orders over $150.</p>
              </div>
              <div className="text-[12px] leading-relaxed">
                <h5 className="text-foreground font-bold tracking-wider uppercase text-[10.5px] mb-0.5">Atelier Exchanges</h5>
                <p>Complimentary 14-day returns and custom signature alteration services.</p>
              </div>
              <div className="text-[12px] leading-relaxed">
                <h5 className="text-foreground font-bold tracking-wider uppercase text-[10.5px] mb-0.5">Artisan Quality</h5>
                <p>Verifiable authenticity and lifetime repair support on all tailored garments.</p>
              </div>
            </div>
          </div>

          {/* Column 3: Information */}
          <div className="space-y-4 py-2">
            <h4 className="text-[12px] uppercase font-bold tracking-[0.2em] text-foreground font-brand-header">Information</h4>
            <ul className="space-y-2.5 font-sans text-sm">
              <li><Link href="/contact" className="hover:text-primary transition-colors">Book Consultation</Link></li>
              <li><Link href="/orders" className="hover:text-primary transition-colors">Track Your Order</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Returns & Exchanges</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy & Terms</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Socials & Newsletter Connect Bar */}
        <div className="border-t border-border/60 pt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center font-sans">
          
          {/* Left: Let's Connect + Socials */}
          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
            <span className="font-brand-serif italic text-3xl text-foreground font-light tracking-wide lowercase">let&apos;s connect</span>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 border border-border/80 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all bg-transparent rounded-full">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" strokeWidth="2" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke="currentColor" strokeWidth="2" />
                </svg>
              </a>
              <a href="#" className="w-8 h-8 border border-border/80 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all bg-transparent rounded-full">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" className="w-8 h-8 border border-border/80 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all bg-transparent rounded-full">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Right: Stay in the Know Newsletter */}
          <div className="flex flex-col sm:flex-row items-center md:justify-end gap-3 w-full">
            <span className="text-[11px] tracking-[0.2em] font-extrabold text-foreground uppercase shrink-0 font-brand-header">Stay in the know:</span>
            <form onSubmit={handleSubscribe} className="relative w-full max-w-sm">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full bg-white border border-border/80 focus:border-primary py-2.5 px-4 pr-10 text-sm focus:outline-none transition-colors text-foreground font-semibold placeholder:text-muted-foreground/60 rounded-none shadow-[0_2px_6px_rgba(0,0,0,0.01)]"
                required
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

        </div>

        {/* Small Center Copyright */}
        <div className="border-t border-border/50 pt-6 text-center text-[10.5px] text-muted-foreground/60 uppercase tracking-[0.2em] font-semibold">
          <p>© 2026 Open Fashion Atelier. All rights reserved.</p>
        </div>

      </div>
    </footer>
  );
}
