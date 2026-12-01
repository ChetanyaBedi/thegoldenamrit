"use client";

import { createContext, useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { useCatalog } from "@/context/CatalogContext";
import type { CouponResult } from "@/lib/coupons";
import { MAX_QUANTITY_PER_LINE, priceCart, type CartLine, type PricedCart } from "@/lib/pricing";

const STORAGE_KEY = "tga-cart-v2";

type Action =
  | { type: "hydrate"; lines: CartLine[]; couponCode: string | null }
  | { type: "add"; productSlug: string; variantId: string; quantity: number }
  | { type: "remove"; productSlug: string; variantId: string }
  | { type: "setQuantity"; productSlug: string; variantId: string; quantity: number }
  | { type: "changeVariant"; productSlug: string; fromVariantId: string; toVariantId: string }
  | { type: "setCoupon"; code: string | null }
  | { type: "clear" };

const clamp = (n: number) => Math.min(Math.max(Math.trunc(n), 1), MAX_QUANTITY_PER_LINE);
const same = (l: CartLine, slug: string, variantId: string) => l.productSlug === slug && l.variantId === variantId;

/** Pure line-item reducer (exported for unit tests). The selected variant is preserved per line. */
export function cartReducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "hydrate":
      return action.lines;
    case "add": {
      const existing = state.find((l) => same(l, action.productSlug, action.variantId));
      if (existing) return state.map((l) => (l === existing ? { ...l, quantity: clamp(l.quantity + action.quantity) } : l));
      return [...state, { productSlug: action.productSlug, variantId: action.variantId, quantity: clamp(action.quantity) }];
    }
    case "remove":
      return state.filter((l) => !same(l, action.productSlug, action.variantId));
    case "setQuantity":
      if (action.quantity < 1) return state.filter((l) => !same(l, action.productSlug, action.variantId));
      return state.map((l) => (same(l, action.productSlug, action.variantId) ? { ...l, quantity: clamp(action.quantity) } : l));
    case "changeVariant": {
      if (action.fromVariantId === action.toVariantId) return state;
      const from = state.find((l) => same(l, action.productSlug, action.fromVariantId));
      if (!from) return state;
      const target = state.find((l) => same(l, action.productSlug, action.toVariantId));
      if (target) {
        return state.filter((l) => l !== from).map((l) => (l === target ? { ...l, quantity: clamp(l.quantity + from.quantity) } : l));
      }
      return state.map((l) => (l === from ? { ...l, variantId: action.toVariantId } : l));
    }
    case "clear":
      return [];
    case "setCoupon":
      return state;
  }
}

interface CartState {
  lines: CartLine[];
  couponCode: string | null;
  ready: boolean;
}

function stateReducer(state: CartState, action: Action): CartState {
  const lines = cartReducer(state.lines, action);
  const couponCode =
    action.type === "setCoupon" ? action.code : action.type === "hydrate" ? action.couponCode : action.type === "clear" ? null : state.couponCode;
  const ready = state.ready || action.type === "hydrate";
  if (lines === state.lines && couponCode === state.couponCode && ready === state.ready) return state;
  return { lines, couponCode, ready };
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.productSlug === "string" && typeof v.variantId === "string" && typeof v.quantity === "number";
}

export interface CartContextValue {
  lines: CartLine[];
  /** Priced with the applied coupon (display only — the server re-prices at checkout) */
  cart: PricedCart;
  ready: boolean;
  couponCode: string | null;
  couponResult: CouponResult | null;
  couponChecking: boolean;
  applyCoupon: (code: string, email?: string) => Promise<CouponResult>;
  removeCoupon: () => void;
  addItem: (productSlug: string, variantId: string, quantity?: number) => void;
  removeItem: (productSlug: string, variantId: string) => void;
  setQuantity: (productSlug: string, variantId: string, quantity: number) => void;
  changeVariant: (productSlug: string, fromVariantId: string, toVariantId: string) => void;
  clearCart: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

async function checkCoupon(code: string, lines: CartLine[], email?: string): Promise<CouponResult> {
  try {
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, items: lines, email }),
    });
    const data = (await res.json()) as CouponResult | { error?: string };
    if ("ok" in data) return data;
    return { ok: false, code, reason: data.error ?? "This code couldn't be checked." };
  } catch {
    return { ok: false, code, reason: "This code couldn't be checked. Please try again." };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const catalog = useCatalog();
  const [{ lines, couponCode, ready }, dispatch] = useReducer(stateReducer, { lines: [], couponCode: null, ready: false });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [couponResult, setCouponResult] = useState<CouponResult | null>(null);
  const [couponChecking, setCouponChecking] = useState(false);

  useEffect(() => {
    let saved: CartLine[] = [];
    let code: string | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object" && Array.isArray((parsed as { lines?: unknown }).lines)) {
        saved = (parsed as { lines: unknown[] }).lines.filter(isCartLine);
        const c = (parsed as { couponCode?: unknown }).couponCode;
        code = typeof c === "string" ? c : null;
      }
    } catch {
      // Storage unavailable or corrupted — start with an empty cart.
    }
    dispatch({ type: "hydrate", lines: saved, couponCode: code });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, couponCode }));
    } catch {
      /* ignore quota / privacy-mode errors */
    }
  }, [lines, couponCode, ready]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        const parsed = e.newValue ? (JSON.parse(e.newValue) as { lines?: unknown[]; couponCode?: string | null }) : null;
        dispatch({ type: "hydrate", lines: (parsed?.lines ?? []).filter(isCartLine), couponCode: parsed?.couponCode ?? null });
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Re-validate an applied coupon whenever the cart changes (server decides).
  useEffect(() => {
    if (!ready || !couponCode || lines.length === 0) return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const result = await checkCoupon(couponCode, lines);
      if (!cancelled) setCouponResult(result);
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [couponCode, lines, ready]);

  const applyCoupon = useCallback(
    async (code: string, email?: string) => {
      setCouponChecking(true);
      const result = await checkCoupon(code, lines, email);
      setCouponChecking(false);
      setCouponResult(result);
      dispatch({ type: "setCoupon", code: result.ok ? result.code : null });
      return result;
    },
    [lines],
  );
  const removeCoupon = useCallback(() => {
    setCouponResult(null);
    dispatch({ type: "setCoupon", code: null });
  }, []);

  const addItem = useCallback((productSlug: string, variantId: string, quantity = 1) => dispatch({ type: "add", productSlug, variantId, quantity }), []);
  const removeItem = useCallback((productSlug: string, variantId: string) => dispatch({ type: "remove", productSlug, variantId }), []);
  const setQuantity = useCallback(
    (productSlug: string, variantId: string, quantity: number) => dispatch({ type: "setQuantity", productSlug, variantId, quantity }),
    [],
  );
  const changeVariant = useCallback(
    (productSlug: string, fromVariantId: string, toVariantId: string) => dispatch({ type: "changeVariant", productSlug, fromVariantId, toVariantId }),
    [],
  );
  const clearCart = useCallback(() => {
    setCouponResult(null);
    dispatch({ type: "clear" });
  }, []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const activeCoupon = couponCode && couponResult?.code === couponCode ? couponResult : null;
  const cart = useMemo(() => priceCart(lines, catalog, { coupon: activeCoupon }), [lines, catalog, activeCoupon]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines, cart, ready, couponCode, couponResult: activeCoupon, couponChecking, applyCoupon, removeCoupon,
      addItem, removeItem, setQuantity, changeVariant, clearCart, drawerOpen, openDrawer, closeDrawer,
    }),
    [lines, cart, ready, couponCode, activeCoupon, couponChecking, applyCoupon, removeCoupon, addItem, removeItem, setQuantity, changeVariant, clearCart, drawerOpen, openDrawer, closeDrawer],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
