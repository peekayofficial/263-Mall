"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { findNearestSuburb } from "@/lib/plans";
import { Business, Product, Service, UserAccount } from "@/lib/types";

export interface CartItem {
  product: Product;
  business: Omit<Business, "passwordHash">;
  quantity: number;
}

export interface ShoppingLocation {
  province: string;
  city: string;
  suburb: string;
  lat?: number;
  lng?: number;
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
  signedInUser: Omit<UserAccount, "passwordHash"> | null;
  refreshSession: () => Promise<void>;
  location: ShoppingLocation;
  setLocation: (loc: ShoppingLocation) => void;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  detectCurrentLocation: () => Promise<{ ok: boolean; message: string }>;
  savedProductIds: string[];
  savedBusinessIds: string[];
  toggleSaved: (kind: "product" | "business", id: string) => Promise<void>;
}

const DEFAULT_LOCATION: ShoppingLocation = {
  province: "Harare",
  city: "Harare",
  suburb: "All suburbs",
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<"USD" | "ZiG">("USD");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [serviceTarget, setServiceTarget] = useState<ServiceInquiryTarget | null>(null);
  const [signedInBusiness, setSignedInBusiness] = useState<Omit<Business, "passwordHash"> | null>(
    null
  );
  const [signedInUser, setSignedInUser] = useState<Omit<UserAccount, "passwordHash"> | null>(null);
  const [location, setLocationState] = useState<ShoppingLocation>(DEFAULT_LOCATION);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [savedBusinessIds, setSavedBusinessIds] = useState<string[]>([]);

  const refreshSession = async () => {
    try {
      const res = await fetch("/api/auth/user", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          user: Omit<UserAccount, "passwordHash"> | null;
          business: Omit<Business, "passwordHash"> | null;
        };
        setSignedInUser(data.user);
        setSignedInBusiness(data.business);
        if (data.user) {
          setSavedProductIds(data.user.savedProductIds || []);
          setSavedBusinessIds(data.user.savedBusinessIds || []);
        }
      }
    } catch {
      // ignore network glitches
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/user", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as {
            user: Omit<UserAccount, "passwordHash"> | null;
            business: Omit<Business, "passwordHash"> | null;
          };
          setSignedInUser(data.user);
          setSignedInBusiness(data.business);
          if (data.user) {
            setSavedProductIds(data.user.savedProductIds || []);
            setSavedBusinessIds(data.user.savedBusinessIds || []);
          }
        }
      } catch {
        // ignore
      }

      try {
        const saved = localStorage.getItem("263mall_cart_v1");
        if (saved && active) setCart(JSON.parse(saved) as CartItem[]);

        const savedLoc = localStorage.getItem("263mall_loc_v1");
        if (savedLoc && active) setLocationState(JSON.parse(savedLoc) as ShoppingLocation);

        const localSavedProds = localStorage.getItem("263mall_saved_prods_v1");
        if (localSavedProds && active) {
          setSavedProductIds((prev) =>
            prev.length > 0 ? prev : (JSON.parse(localSavedProds) as string[])
          );
        }

        const localSavedBiz = localStorage.getItem("263mall_saved_biz_v1");
        if (localSavedBiz && active) {
          setSavedBusinessIds((prev) =>
            prev.length > 0 ? prev : (JSON.parse(localSavedBiz) as string[])
          );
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

  const setLocation = (loc: ShoppingLocation) => {
    setLocationState(loc);
    try {
      localStorage.setItem("263mall_loc_v1", JSON.stringify(loc));
    } catch {
      // ignore
    }
  };

  const detectCurrentLocation = (): Promise<{ ok: boolean; message: string }> => {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        resolve({ ok: false, message: "Device GPS is unavailable. Please select your suburb." });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const nearest = findNearestSuburb(latitude, longitude);
          setLocation({
            province: nearest.province,
            city: nearest.city,
            suburb: nearest.suburb,
            lat: latitude,
            lng: longitude,
          });
          resolve({
            ok: true,
            message: `Location set near ${nearest.suburb}, ${nearest.city}`,
          });
        },
        () => {
          resolve({
            ok: false,
            message: "Location permission declined. Choose your city & suburb below.",
          });
        },
        { timeout: 8000 }
      );
    });
  };

  const toggleSaved = async (kind: "product" | "business", id: string) => {
    if (kind === "product") {
      setSavedProductIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        try {
          localStorage.setItem("263mall_saved_prods_v1", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    } else {
      setSavedBusinessIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        try {
          localStorage.setItem("263mall_saved_biz_v1", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }

    if (signedInUser) {
      await fetch("/api/auth/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_saved", kind, targetId: id }),
      }).catch(() => undefined);
    }
  };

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
        signedInUser,
        refreshSession,
        location,
        setLocation,
        locationModalOpen,
        setLocationModalOpen,
        detectCurrentLocation,
        savedProductIds,
        savedBusinessIds,
        toggleSaved,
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
