"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      return toast.error("Please fill in all required fields.");
    }
    setIsLoading(true);
    try {
      const api = (await import("@/lib/axios")).default;
      await api.post("/contact", formData);
      toast.success("Thank you! Your message has been saved in our database.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit contact message. Try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const locations = [
    { city: "New York Store", street: "124 Grand Street, SoHo", phone: "+1 212 966 0124" },
    { city: "Paris Showroom", street: "24 Rue de Sèvres, Saint-Germain", phone: "+33 1 45 49 24 24" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-16">
      {/* Page Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          CONTACT US
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed mt-2">
          Have an inquiry, feedback, or retail support request? Get in touch with our luxury concierge services.
        </p>
      </div>

      {/* Grid: Form & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Side: Boutique locations & coordinates */}
        <div className="lg:col-span-5 space-y-10">
          <div className="space-y-6">
            <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground">
              Direct Channels
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 border border-border flex items-center justify-center text-primary flex-shrink-0">
                  <Mail size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Email Concierge</p>
                  <p className="text-xs font-bold">support@openfashion.com</p>
                </div>
              </div>

              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 border border-border flex items-center justify-center text-primary flex-shrink-0">
                  <Phone size={16} />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Phone Lines</p>
                  <p className="text-xs font-bold">+1 (800) 966-2424</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-border/40">
            <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground">
              Our Boutiques
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {locations.map((loc, i) => (
                <div key={i} className="space-y-2">
                  <h4 className="text-xs font-brand-header font-bold text-foreground tracking-wider uppercase">{loc.city}</h4>
                  <p className="text-xs text-muted-foreground">{loc.street}</p>
                  <p className="text-[10px] font-bold text-primary">{loc.phone}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Message form */}
        <div className="lg:col-span-7 bg-white border border-border p-8 shadow-sm">
          <h3 className="font-brand-header text-sm tracking-widest font-bold uppercase text-foreground mb-6">
            Send Message
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 px-4 text-xs focus:outline-none transition-colors"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 px-4 text-xs focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Product sizing query, shipping check..."
                className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 px-4 text-xs focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Your Message *</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us how we can help you today..."
                rows={5}
                className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 px-4 text-xs focus:outline-none transition-colors resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" size={16} /> : <>Send Message <Send size={14} /></>}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
