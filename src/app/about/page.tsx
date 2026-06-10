"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Award, Heart, CheckCircle2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16 pb-20">
      
      {/* Intro Banner */}
      <section className="relative min-h-[45vh] flex items-center justify-center overflow-hidden px-6 bg-secondary/20">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-1.5 rounded-none bg-primary/10 text-primary text-[10px] font-bold tracking-widest uppercase border border-primary/25"
          >
            OUR STORY
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-brand-header text-4xl md:text-6xl font-black tracking-widest text-foreground uppercase leading-tight"
          >
            THE ART OF <br />
            <span className="font-brand-serif italic lowercase tracking-normal text-primary">minimalism</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xs text-muted-foreground leading-relaxed max-w-2xl mx-auto"
          >
            At Open Fashion, we believe garments should do more than just serve a function—they should serve as an elegant extension of your design senses. We curate signature fabrics that marry durability with striking, timeless silhouettes.
          </motion.p>
        </div>
      </section>

      {/* Pillars Grid */}
      <section className="max-w-6xl mx-auto px-6 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <ShieldCheck size={24} />,
              title: "Exceptional Quality",
              desc: "Every single stitch and hardware detail undergoes rigorous quality auditing to guarantee pure boutique excellence."
            },
            {
              icon: <Award size={24} />,
              title: "Ethical Sourcing",
              desc: "We stand firmly by environmental integrity, partnering exclusively with verified green textile artisans."
            },
            {
              icon: <Heart size={24} />,
              title: "Curated Experience",
              desc: "From checkout payments to automated tracking notifications, your design fulfillment journey is guarded."
            }
          ].map((pillar, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white border border-border/80 p-8 rounded-none flex flex-col items-start gap-4 hover:border-primary/20 transition-all shadow-sm"
            >
              <div className="w-11 h-11 bg-primary/10 text-primary flex items-center justify-center rounded-none rotate-45 border border-primary/20">
                <div className="-rotate-45">{pillar.icon}</div>
              </div>
              <h3 className="font-brand-header text-sm tracking-wider font-bold text-foreground uppercase mt-2">{pillar.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Brand Journey */}
      <section className="max-w-6xl mx-auto px-6 w-full">
        <div className="bg-white border border-border rounded-none p-8 md:p-12 flex flex-col lg:flex-row items-center gap-12 shadow-sm">
          <div className="w-full lg:w-1/2 rounded-none overflow-hidden aspect-[4/3] bg-secondary border border-border/40">
            <img
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
              alt="Open Fashion craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="w-full lg:w-1/2 space-y-6">
            <h2 className="font-brand-header text-2xl md:text-3xl font-extrabold tracking-widest text-foreground uppercase">
              Our Promise to You
            </h2>
            <div className="w-16 h-1 bg-primary" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              We understand that modern shopping can feel generic and disconnected. That's why we curate narrow, high-value collections instead of endless pages of mediocrity. 
            </p>
            <div className="space-y-3.5">
              {[
                "100% Genuine, Authenticated Fabrications",
                "Transaction-safe Encrypted Card Processing",
                "DHL Worldwide Express Tracking Logistics",
                "Premium customer concierge support"
              ].map((promise, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs font-semibold text-foreground">
                  <CheckCircle2 size={14} className="text-primary flex-shrink-0" />
                  <span>{promise}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
    </div>
  );
}
