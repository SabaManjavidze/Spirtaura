"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CartLine } from "@/lib/cart/types";
import { mergeAndLoadCart, persistCart } from "@/server/actions/cart";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Cart state. Guests: localStorage only. Logged-in users: merged into their
 * Supabase cart on sign-in, then kept in sync (debounced) after each change.
 * Display data here is never trusted server-side — placeOrder re-validates.
 */

const STORAGE_KEY = "spirtaura_cart_v1";
const MAX_QTY_PER_LINE = 99;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  hydrated: boolean;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed)
      ? parsed.filter((l) => l && typeof l.variantId === "string" && l.qty > 0)
      : [];
  } catch {
    return [];
  }
}

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mergedOnce = useRef(false);

  // Hydrate from localStorage after mount (avoids SSR mismatch).
  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  // Persist locally on every change; mirror to DB (debounced) when signed in.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage full/blocked — cart still works in memory */
    }
    if (signedIn) {
      if (syncTimer.current) clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        void persistCart(lines.map((l) => ({ variantId: l.variantId, qty: l.qty })));
      }, 800);
    }
  }, [lines, hydrated, signedIn]);

  // Watch auth state; on sign-in, merge the guest cart into the DB cart.
  useEffect(() => {
    if (!hydrated || !isSupabaseConfigured()) return;
    let unsubscribe: (() => void) | undefined;

    void (async () => {
      const { createSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createSupabaseBrowserClient();

      const merge = async () => {
        if (mergedOnce.current) return;
        mergedOnce.current = true;
        setSignedIn(true);
        const merged = await mergeAndLoadCart(
          readStorage().map((l) => ({ variantId: l.variantId, qty: l.qty })),
        );
        if (merged) setLines(merged);
      };

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) void merge();

      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN") void merge();
        if (event === "SIGNED_OUT") {
          mergedOnce.current = false;
          setSignedIn(false);
        }
      });
      unsubscribe = () => data.subscription.unsubscribe();
    })();

    return () => unsubscribe?.();
  }, [hydrated]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.variantId === line.variantId);
      const cap = Math.min(MAX_QTY_PER_LINE, line.stockQty > 0 ? line.stockQty : MAX_QTY_PER_LINE);
      if (existing) {
        return prev.map((l) =>
          l.variantId === line.variantId
            ? { ...l, ...line, qty: Math.min(l.qty + qty, cap) }
            : l,
        );
      }
      return [...prev, { ...line, qty: Math.min(qty, cap) }];
    });
    setIsOpen(true);
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.variantId !== variantId)
        : prev.map((l) =>
            l.variantId === variantId
              ? {
                  ...l,
                  qty: Math.min(
                    qty,
                    MAX_QTY_PER_LINE,
                    l.stockQty > 0 ? l.stockQty : MAX_QTY_PER_LINE,
                  ),
                }
              : l,
          ),
    );
  }, []);

  const remove = useCallback((variantId: string) => {
    setLines((prev) => prev.filter((l) => l.variantId !== variantId));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + l.priceGel * l.qty, 0);
    return { lines, count, subtotal, isOpen, hydrated, open, close, add, setQty, remove, clear };
  }, [lines, isOpen, hydrated, open, close, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
