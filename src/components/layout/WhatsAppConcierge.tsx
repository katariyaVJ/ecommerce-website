"use client";

import React, { useState } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function WhatsAppConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [msgText, setMsgText] = useState("");

  const conciergeReplies = [
    { text: "Help me with size guides", query: "Hello Open Fashion, I need help selecting the correct size for a garment." },
    { text: "Track my order delivery", query: "Hello Open Fashion, I would like to check my order shipment status." },
    { text: "Inquire about custom tailoring", query: "Hello Open Fashion, I am interested in custom fit tailor options." }
  ];

  const handleStartChat = (customText?: string) => {
    const finalMsg = customText || msgText || "Hello Open Fashion Atelier!";
    const encoded = encodeURIComponent(finalMsg);
    // Standard mock WhatsApp API redirect
    window.open(`https://wa.me/1234567890?text=${encoded}`, "_blank");
    setMsgText("");
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Pulse Notification dot & Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 relative cursor-pointer group"
      >
        <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full animate-ping" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full border-2 border-white" />
        <MessageSquare size={20} className="group-hover:rotate-6 transition-transform" />
      </button>

      {/* Floating Concierge Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-80 sm:w-96 bg-white border border-border/80 shadow-2xl p-5 space-y-4 rounded-none text-foreground"
          >
            {/* Header */}
            <div className="flex justify-between items-start border-b border-border/30 pb-3">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary uppercase shrink-0">
                  OF
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white" />
                </div>
                <div>
                  <h4 className="font-brand-header text-[10px] font-black uppercase tracking-widest text-foreground">
                    Atelier Concierge
                  </h4>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                    Online & Ready
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-0.5 hover:text-primary transition-colors text-muted-foreground"
              >
                <X size={16} />
              </button>
            </div>

            {/* Welcome message */}
            <div className="bg-secondary/15 p-3.5 border border-border/30 text-xs text-muted-foreground leading-relaxed">
              <span className="font-bold text-foreground block mb-1">Open Fashion Care</span>
              Welcome to our Atelier. Ask us any questions regarding fabric weights, styling recommendations, or shipment arrivals.
            </div>

            {/* Quick replies */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Common Requests</span>
              <div className="flex flex-col gap-1.5">
                {conciergeReplies.map((r, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleStartChat(r.query)}
                    className="text-left bg-white hover:bg-secondary/20 border border-border/60 py-2 px-3 text-[10px] uppercase font-bold tracking-widest text-foreground transition-all rounded-none cursor-pointer"
                  >
                    {r.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input messaging */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleStartChat();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Type your Atelier inquiry..."
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                className="flex-1 bg-secondary/20 border border-border/70 focus:border-primary text-xs px-3 py-2 focus:outline-none rounded-none text-foreground font-semibold"
              />
              <button
                type="submit"
                className="bg-black hover:bg-primary text-white p-2.5 transition-colors rounded-none cursor-pointer flex items-center justify-center"
              >
                <Send size={13} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
