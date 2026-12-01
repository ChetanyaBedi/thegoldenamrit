"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { CartItem } from "@/components/cart/CartItem";
import { ButtonLink } from "@/components/ui/Button";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/lib/utils";

/** Closes the drawer whenever the route changes. Isolated in <Suspense> because the pathname is URL data. */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onNavigate();
  }, [pathname, onNavigate]);
  return null;
}

/** Slide-out mini cart, opened from the navbar or after adding an item. */
export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <>
    <Suspense fallback={null}>
      <CloseOnNavigate onNavigate={closeDrawer} />
    </Suspense>
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 h-full w-full cursor-default bg-forest-deep/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            tabIndex={-1}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl focus:outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-forest/10 px-6 py-5">
              <h2 className="font-display text-2xl text-forest">Your Cart</h2>
              <button type="button" onClick={closeDrawer} className="grid h-10 w-10 place-items-center text-forest hover:text-gold-deep" aria-label="Close cart">
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <ShoppingBag className="h-10 w-10 text-gold" strokeWidth={1.2} />
                <p className="font-display text-2xl text-forest">Your cart is waiting to be filled.</p>
                <ButtonLink href="/shop" onClick={closeDrawer}>
                  Explore Our Collection
                </ButtonLink>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-forest/10 overflow-y-auto px-6">
                  {cart.lines.map((line) => (
                    <li key={`${line.productSlug}-${line.variantId}`} className="py-5">
                      <CartItem line={line} compact />
                    </li>
                  ))}
                </ul>
                <div className="border-t border-forest/10 bg-ivory-deep/60 px-6 py-6">
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow text-ink/60">Subtotal</span>
                    <span className="font-display text-3xl text-forest">{formatPrice(cart.subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/55">Shipping is calculated at checkout.</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <ButtonLink href="/cart" variant="secondary" onClick={closeDrawer}>
                      View Cart
                    </ButtonLink>
                    <ButtonLink href="/checkout" onClick={closeDrawer}>
                      Checkout
                    </ButtonLink>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
