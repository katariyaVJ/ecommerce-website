"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, Lock, Loader2, ArrowRight, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const register = useAuthStore((state) => state.register);
  const socialLogin = useAuthStore((state) => state.socialLogin);
  const router = useRouter();

  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    try {
      await socialLogin(provider, `${provider}user@example.com`, `Mock ${provider} User`);
      try {
        const { useCartStore } = await import("@/store/useCartStore");
        const { useWishlistStore } = await import("@/store/useWishlistStore");
        await Promise.all([
          useCartStore.getState().syncWithBackend(),
          useWishlistStore.getState().syncWithBackend(),
        ]);
      } catch (syncErr) {
        console.error("Failed to sync stores upon login", syncErr);
      }
      toast.success(`Welcome back via ${provider}!`);
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Social login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirmation) {
      return toast.error("Passwords do not match");
    }

    setIsLoading(true);
    try {
      await register(formData);
      try {
        const { useCartStore } = await import("@/store/useCartStore");
        const { useWishlistStore } = await import("@/store/useWishlistStore");
        await Promise.all([
          useCartStore.getState().syncWithBackend(),
          useWishlistStore.getState().syncWithBackend(),
        ]);
      } catch (syncErr) {
        console.error("Failed to sync stores upon registration", syncErr);
      }
      toast.success("Welcome to Open Fashion! Your account is ready.");
      router.push("/dashboard");
    } catch (error: any) {
      const errors = error.response?.data?.errors;
      if (errors) {
        Object.values(errors).flat().forEach((err: any) => toast.error(err));
      } else {
        toast.error("Registration failed. Please check your data and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white border border-border p-8 md:p-10 shadow-sm rounded-none">
          <div className="text-center mb-8">
            <h1 className="font-brand-header text-3xl font-black tracking-widest text-foreground uppercase">
              CREATE ACCOUNT
            </h1>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
            <p className="text-xs text-muted-foreground">Sign up to enjoy express order checkouts and direct dashboard access.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 pl-12 pr-12 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
                  className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3 pl-12 pr-12 text-xs focus:outline-none transition-colors rounded-none"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none mt-4"
            >
              {isLoading ? <Loader2 className="animate-spin" size={16} /> : <>Create Account <ArrowRight size={14} /></>}
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-muted-foreground border-t border-border/30 pt-6">
            <p className="mb-4 font-bold uppercase tracking-widest text-[10px]">Or continue with</p>
            <div className="flex gap-4 justify-center">
              <button
                type="button"
                onClick={() => handleSocialLogin('google')}
                className="w-10 h-10 rounded-full border border-border/60 flex items-center justify-center hover:bg-secondary transition-colors"
                title="Continue with Google"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('facebook')}
                className="w-10 h-10 rounded-full border border-border/60 flex items-center justify-center hover:bg-secondary transition-colors"
                title="Continue with Facebook"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin('apple')}
                className="w-10 h-10 rounded-full border border-border/60 flex items-center justify-center hover:bg-secondary transition-colors text-black"
                title="Continue with Apple"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg"><path d="M16.594 4.576c.725-.873 1.205-2.094 1.077-3.321-1.047.042-2.339.697-3.084 1.583-.668.784-1.242 2.046-1.087 3.242 1.173.085 2.368-.616 3.094-1.504zM20.218 20.081c-1.397 2.05-2.862 4.103-5.111 4.148-2.222.046-2.92-1.336-5.441-1.336-2.52 0-3.308 1.29-5.44 1.336-2.215.045-3.878-2.278-5.276-4.322C1.121 16.035-.783 10.373.916 6.452c.843-1.94 2.762-3.183 4.887-3.228 2.155-.045 4.17 1.455 5.485 1.455 1.314 0 3.738-1.803 6.323-1.538 1.092.115 4.172.44 6.166 3.396-4.908 2.923-4.066 9.878.841 13.544z"/></svg>
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-muted-foreground border-t border-border/30 pt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-bold uppercase hover:underline ml-1">
              Sign In
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
