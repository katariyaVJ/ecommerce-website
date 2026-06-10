"use client";

import React from "react";

export default function TermsPage() {
  const sections = [
    {
      title: "1. Purchase Contracts & Billing",
      body: "By submitting an order on our storefront, you verify that all billing and payment details are accurate and that you are authorized to make the purchase. We charge your card immediately upon transactional authorization during checkout."
    },
    {
      title: "2. Order Acceptance & Inventory Bounds",
      body: "We reserve the absolute right to cancel or reject any order if inventory stock levels are depleted or errors are identified in catalog prices. In such instances, we void the transaction and issue an immediate 100% refund."
    },
    {
      title: "3. Shipping Contracts & Custom Duties",
      body: "All logistics deliveries are dispatched to your submitted delivery coordinates. The client holds absolute responsibility for any custom taxes, import duties, or local charges levied by your country's customs bureau."
    },
    {
      title: "4. Return Policies & Garment Conditions",
      body: "To qualify for refunds, returned garments must be unworn, unwashed, and kept in perfect showroom condition with all original tags attached. We reject any returns showing signs of wear, makeup stains, or alterations."
    }
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 flex flex-col gap-10">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
          TERMS & CONDITIONS
        </h1>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase font-bold mt-2">
          Last Updated: May 18, 2026
        </p>
      </div>

      {/* Policies Block */}
      <div className="space-y-8 bg-white border border-border p-8 md:p-12 shadow-sm leading-relaxed text-xs">
        <p className="text-muted-foreground">
          Welcome to <span className="font-bold text-foreground">Open Fashion</span>. These purchase terms outline the contract governing your catalog acquisitions, checkouts, delivery rights, and return parameters. By shopping with us, you agree to these conditions.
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
            Reviewing or disputing purchase terms? Contact us at <span className="text-primary hover:underline">legal@openfashion.com</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
