"use client";

import React from "react";

export default function PrivacyPolicyPage() {
  const sections = [
    {
      title: "1. Information We Collect",
      body: "We collect direct transaction credentials (name, delivery address, phone number) when you purchase or register. We securely log payment reference metadata; your actual raw card numbers are handled directly by payment gateways (Stripe/PayPal) and are never stored on our servers."
    },
    {
      title: "2. How We Protect Your Data",
      body: "We implement advanced industry-standard secure socket layers (SSL/TLS) to encrypt all communications between your browser and our Laravel API backend. Access tokens are cryptographically signed using Laravel Sanctum to block unauthorized data manipulation."
    },
    {
      title: "3. Cookies Preference & Sizing Cache",
      body: "We utilize light, temporary functional cookies to maintain your shopping cart state, keep your favorites persisted inside your local Wishlist drawer, and log authenticated customer profiles across sessions. You can configure cookie permissions in your browser configurations."
    },
    {
      title: "4. Third-Party Sharing Rules",
      body: "Open Fashion strictly protects your data. We never rent, lease, or barter your customer details to marketing firms. We share shipping details exclusively with verified express logistics providers (e.g. DHL, UPS) to process your order deliveries."
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-10">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          PRIVACY POLICY
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase font-bold mt-2">
          Effective Date: May 18, 2026
        </p>
      </div>

      {/* Policies Block */}
      <div className="space-y-8 bg-white border border-border p-8 md:p-12 shadow-sm leading-relaxed text-xs">
        <p className="text-muted-foreground">
          At <span className="font-bold text-foreground">Open Fashion</span>, we value your privacy above all else. This privacy charter details the types of personal credentials we collect, how we store and protect your orders, and your absolute rights over your data.
        </p>

        {sections.map((sec, i) => (
          <div key={i} className="space-y-3">
            <h3 className="font-brand-header font-bold text-foreground text-sm tracking-wider uppercase">
              {sec.title}
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {sec.body}
            </p>
          </div>
        ))}

        <div className="pt-6 border-t border-border/20 text-center">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Questions regarding our policy? Email us at <span className="text-primary hover:underline">privacy@openfashion.com</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
