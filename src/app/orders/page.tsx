"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, ChevronRight, ShoppingBag, Loader2 } from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function OrdersHistoryPage() {
  const { isAuthenticated, fetchUser } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      fetchUser();
    }
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders");
        setOrders(response.data.data || response.data);
      } catch (error) {
        console.error("Failed to load user orders", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (isAuthenticated) {
      fetchOrders();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <Package className="text-primary mb-4" size={44} />
        <h2 className="font-brand-header text-2xl font-black uppercase tracking-widest text-foreground">
          MY ORDERS
        </h2>
        <div className="open-fashion-divider">
          <div className="open-fashion-divider-diamond" />
        </div>
        <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
          Please sign in to view your orders, track shipments, and access dynamic invoices.
        </p>
        <Link
          href="/login?redirect=/orders"
          className="luxury-btn-primary px-8 py-3.5 text-xs uppercase tracking-widest"
        >
          Sign In to View Orders
        </Link>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
    processing: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
    shipped: "bg-purple-500/10 text-purple-600 border border-purple-500/20",
    delivered: "bg-green-500/10 text-green-600 border border-green-500/20",
    cancelled: "bg-red-500/10 text-red-600 border border-red-500/20",
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 flex flex-col gap-10">
      
      {/* Header */}
      <div className="text-center md:text-left flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-brand-header text-4xl md:text-5xl font-black tracking-widest uppercase">
            MY ORDERS
          </h1>
          <p className="text-xs text-muted-foreground mt-2">Manage and track your premium orders and invoices.</p>
        </div>
        
        <Link
          href="/shop"
          className="luxury-btn-secondary py-2.5 px-6 text-xs uppercase tracking-widest"
        >
          Shop More
        </Link>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-secondary/15 border border-border/50 rounded-none max-w-xl mx-auto w-full">
          <ShoppingBag className="mx-auto text-muted-foreground mb-4" size={36} />
          <h3 className="font-brand-header text-base font-bold mb-2">No Orders Placed Yet</h3>
          <p className="text-xs text-muted-foreground mb-6">Explore our curated collections to start buying.</p>
          <Link
            href="/shop"
            className="luxury-btn-primary py-3.5 px-8 text-xs tracking-widest"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border border-border p-6 md:p-8 rounded-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:border-primary/20 transition-all shadow-sm"
            >
              
              {/* Order Info & Images */}
              <div className="space-y-4 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider">Order #{order.id}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                  </span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-none uppercase tracking-widest ${statusColors[order.status] || "bg-secondary text-foreground"}`}>
                    {order.status}
                  </span>
                </div>

                {/* Thumbnails of items inside the order */}
                <div className="flex gap-3 items-center overflow-x-auto pb-1 no-scrollbar">
                  {order.items && order.items.map((item: any) => (
                    <div key={item.id} className="w-11 h-14 bg-secondary border border-border/40 shrink-0 relative">
                      <img
                        src={item.product?.images?.[0] || "/images/headphones.png"}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 right-0 bg-background/90 text-[8px] font-bold px-1 border-t border-l border-border/40">
                        x{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price & Details Redirection */}
              <div className="flex justify-between md:justify-end items-center gap-6 w-full md:w-auto pt-4 md:pt-0 border-t border-border/20 md:border-t-0">
                <div className="text-left md:text-right">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block">Total Amount</span>
                  <span className="font-extrabold text-base text-foreground">
                    ${parseFloat(order.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <Link
                  href={`/orders/${order.id}`}
                  className="w-10 h-10 border border-border flex items-center justify-center transition-colors hover:bg-secondary/40 rounded-none shrink-0"
                >
                  <ChevronRight size={16} />
                </Link>
              </div>

            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
