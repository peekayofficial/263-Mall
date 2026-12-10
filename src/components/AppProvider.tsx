"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Business, Product, Service } from "@/lib/types";

export interface CartItem {
  product: Product;
  business: Omit<Business, "passwordHash">;
  quantity: number;
}

interface ServiceInquiryTarget {
  service: Service;
  business: Omit<Business, "passwordHash">;
}

interface AppContextValue {
  currency: "USD" | "ZiG";
  setCurrency: (c: "USD" | "ZiG") => void;
  cart: CartItem[];
  addToCart: (product: Product, business: Omit<Business, "passwordHash">) => void;
  updateQty: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearBusinessCart: (businessId: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  serviceTarget: ServiceInquiryTarget | null;
  openServiceInquiry: (service: Service, business: Omit<Business, "passwordHash">) => void;
  closeServiceInquiry: () => void;
  signedInBusiness: Omit<Business, "passwordHash"> | null;
  refreshSession: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<"USD" | "ZiG">("USD");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [serviceTarget, setServiceTarget] = useState<ServiceInquiryTarget | null>(null);
  const [signedInBusiness, setSignedInBusiness] = useState<Omit<Business, "passwordHash"> | null>(null);

  const refreshSession = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { business: Omit<Business, "passwordHash"> | null };
        setSignedInBusiness(data.business);
      }
    } catch {
      // ignore network glitches
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { business: Omit<Business, "passwordHash"> | null };
          setSignedInBusiness(data.business);
        }
      } catch {
        // ignore network glitches
      }

      try {
        const saved = localStorage.getItem("263mall_cart_v1");
        if (saved && active) {
          setCart(JSON.parse(saved) as CartItem[]);
        }
      } catch {
        // ignore
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("263mall_cart_v1", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const addToCart = (product: Product, business: Omit<Business, "passwordHash">) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, business, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearBusinessCart = (businessId: string) => {
    setCart((prev) => prev.filter((item) => item.business.id !== businessId));
  };

  const openServiceInquiry = (service: Service, business: Omit<Business, "passwordHash">) => {
    setServiceTarget({ service, business });
  };

  const closeServiceInquiry = () => setServiceTarget(null);

  return (
    <AppContext.Provider
      value={{
        currency,
        setCurrency,
        cart,
        addToCart,
        updateQty,
        removeFromCart,
        clearBusinessCart,
        cartOpen,
        setCartOpen,
        serviceTarget,
        openServiceInquiry,
        closeServiceInquiry,
        signedInBusiness,
        refreshSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
