import type { Metadata } from "next";
import { Tenor_Sans, Bodoni_Moda, Inter } from "next/font/google";
import "./globals.css";

const tenorSans = Tenor_Sans({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-tenor",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

import Navbar from "@/components/layout/Navbar";
import WhatsAppConcierge from "@/components/layout/WhatsAppConcierge";
import CompareDrawer from "@/components/layout/CompareDrawer";

export const metadata: Metadata = {
  title: "Open Fashion | Luxury & Minimalist Trends",
  description: "Shop premium clothing, leather accessories, and luxury lifestyle pieces crafted with pure detail.",
};

import { Toaster } from "react-hot-toast";

import Footer from "@/components/layout/Footer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${tenorSans.variable} ${bodoniModa.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground" suppressHydrationWarning>
        <Toaster position="top-center" />
        <Navbar />
        <main className="flex-1 pt-20">
          {children}
        </main>
        <Footer />
        <WhatsAppConcierge />
        <CompareDrawer />
      </body>
    </html>
  );
}
