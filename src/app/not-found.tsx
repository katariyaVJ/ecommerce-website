"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Compass, PhoneCall } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[85vh] bg-[#FAF7F2] flex items-center justify-center px-4 py-16 md:py-24 relative overflow-hidden">
      {/* Decorative subtle texture/background blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl w-full bg-white border border-border/60 shadow-xl grid grid-cols-1 md:grid-cols-12 overflow-hidden relative z-10"
      >
        {/* Left Side: Elegant Mood Image */}
        <div className="hidden md:block md:col-span-5 relative h-full min-h-[500px] overflow-hidden bg-zinc-900">
          <img 
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80" 
            alt="Lost in translation" 
            className="absolute inset-0 w-full h-full object-cover opacity-80 grayscale mix-blend-luminosity hover:scale-105 transition-transform duration-[2000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white space-y-2">
            <span className="text-[9px] tracking-[0.3em] font-extrabold uppercase opacity-85">ATELIER STYLUZA</span>
            <p className="font-brand-serif italic text-lg font-light leading-relaxed">
              "True style is having the courage of one's own choices."
            </p>
          </div>
        </div>

        {/* Right Side: Content */}
        <div className="col-span-1 md:col-span-7 p-8 sm:p-12 md:p-16 flex flex-col justify-center text-left space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="text-[10px] tracking-[0.3em] font-extrabold text-primary uppercase bg-primary/5 px-2.5 py-1">ERROR 404</span>
            </div>
            
            <h1 className="font-brand-serif italic text-4xl sm:text-5xl text-foreground font-light leading-tight">
              Lost in Transition
            </h1>
            
            <div className="w-12 h-[1px] bg-primary" />
            
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md font-medium">
              The editorial page or collection you are seeking has been archived, renamed, or is temporarily unavailable while we curate our seasonal studio drops.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 pt-2">
            <h3 className="font-brand-header text-[10px] tracking-[0.2em] font-extrabold text-foreground uppercase">RECOMMENDED PATHS</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link 
                href="/shop" 
                className="group flex items-center gap-3 p-3 border border-border/50 hover:border-primary/80 transition-colors bg-[#FAF7F2]/50 hover:bg-[#FAF7F2]"
              >
                <div className="w-8 h-8 rounded-none border border-border/80 flex items-center justify-center bg-white group-hover:bg-primary/5 transition-colors">
                  <Compass size={14} className="text-primary" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-foreground">Browse Shop</h4>
                  <p className="text-[9px] text-muted-foreground">Explore all items</p>
                </div>
              </Link>

              <Link 
                href="/contact" 
                className="group flex items-center gap-3 p-3 border border-border/50 hover:border-primary/80 transition-colors bg-[#FAF7F2]/50 hover:bg-[#FAF7F2]"
              >
                <div className="w-8 h-8 rounded-none border border-border/80 flex items-center justify-center bg-white group-hover:bg-primary/5 transition-colors">
                  <PhoneCall size={14} className="text-primary" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-foreground">Speak to Stylist</h4>
                  <p className="text-[9px] text-muted-foreground">Get boutique assistance</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Primary Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Link
              href="/"
              className="bg-black hover:bg-primary text-white uppercase font-brand-header tracking-widest text-[10px] font-bold py-4 px-8 transition-all rounded-none inline-flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              <ArrowLeft size={12} /> Go Back Home
            </Link>
            <Link
              href="/new-arrivals"
              className="border border-black hover:bg-black hover:text-white text-black uppercase font-brand-header tracking-widest text-[10px] font-bold py-4 px-8 transition-all rounded-none inline-flex items-center justify-center gap-2 cursor-pointer bg-transparent text-center"
            >
              New Arrivals <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
