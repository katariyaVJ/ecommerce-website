"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, Loader2 } from "lucide-react";
import api from "@/lib/axios";

export default function FaqsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqItems, setFaqItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fallbackFaqs = [
    {
      category: "Shipping & Delivery",
      question: "Do you offer international shipping?",
      answer: "Yes! Open Fashion ships worldwide. We offer free DHL express shipping on all orders over $150. Normal international shipping takes 5-10 business days."
    },
    {
      category: "Shipping & Delivery",
      question: "How can I track my order status?",
      answer: "Once your package is dispatched, we send you an automated tracking link via email. You can also view your live delivery coordinates from the Order History page inside your User Dashboard."
    },
    {
      category: "Payments & Security",
      question: "What payment gateways do you support?",
      answer: "We support major credit cards (Visa, Mastercard, American Express), Apple Pay, Google Pay, and encrypted secure direct bank transfers."
    },
    {
      category: "Returns & Exchanges",
      question: "What is your return policy?",
      answer: "We want you to be completely satisfied with your purchase. We offer simple 30-day return windows for all unworn apparel, bags, and accessories with original tags intact."
    },
    {
      category: "Returns & Exchanges",
      question: "How do I start an exchange?",
      answer: "Simply navigate to your Order History inside the User Dashboard, select the appropriate invoice, click 'Start Return/Exchange', print the pre-paid UPS label, and drop it off."
    },
    {
      category: "Sizing & Garment Care",
      question: "How do I choose the correct size?",
      answer: "Every details page has a dynamic Sizing Guide linked right above the add-to-cart button. We specify precise flat-measured inches alongside suggested height/weight profiles."
    }
  ];

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await api.get("/faqs");
        if (response.data && response.data.length > 0) {
          setFaqItems(response.data);
        } else {
          setFaqItems(fallbackFaqs);
        }
      } catch (err) {
        console.error("Failed to load backend faqs, using fallbacks", err);
        setFaqItems(fallbackFaqs);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-10">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          FAQ
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed mt-2">
          Frequently asked support questions regarding payments, size configurations, shipping, and exchange rules.
        </p>
      </div>

      {/* FAQs List Accordion */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : (
        <div className="space-y-4">
        {faqItems.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="bg-white border border-border/80 p-5 transition-all shadow-sm"
            >
              <button
                onClick={() => handleToggle(index)}
                className="w-full flex items-center justify-between text-left font-brand-header text-xs tracking-wider font-bold text-foreground py-1"
              >
                <div className="flex gap-3 items-center">
                  <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-none font-bold uppercase shrink-0">
                    {faq.category}
                  </span>
                  <span>{faq.question}</span>
                </div>
                <ChevronDown
                  size={16}
                  className={`text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-xs text-muted-foreground leading-relaxed pt-4 mt-2 border-t border-border/20">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
