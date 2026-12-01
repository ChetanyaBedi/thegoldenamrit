"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { MegaMenu } from "@/components/layout/MegaMenu";
import { Logo } from "@/components/ui/Logo";
import { mainNav } from "@/config/navigation";
import { useCatalog } from "@/context/CatalogContext";
import { useCart } from "@/hooks/useCart";
import { cn } from "@/lib/utils";

/**
 * The pathname is URL data: it is read inside <Suspense> so pages with dynamic params can
 * still be prerendered (and re-rendered after admin edits). The fallback is the same navbar
 * without the active-link state, so nothing visibly shifts.
 */
export function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname="" />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname()} />;
}

function NavbarView({ pathname }: { pathname: string }) {
  const router = useRouter();
  const catalog = useCatalog();
  const { cart, ready, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(76);
  const searchRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const megaTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const overHero = pathname === "/" && !scrolled && !menuOpen && !megaOpen && !searchOpen;
  const light = overHero;

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMegaOpen(false);
  };

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
    closeAll();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const openMega = () => {
    window.clearTimeout(megaTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };

  const count = ready ? cart.itemCount : 0;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/shop" && pathname.startsWith("/product")));

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={closeMegaSoon}
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,color] duration-500",
          // On the homepage the header always overlaps the hero, so toggling its look never shifts layout.
          pathname === "/" && "-mb-[76px] md:-mb-[84px]",
          overHero ? "bg-transparent" : "bg-ivory/95 shadow-[0_1px_0_rgba(24,59,43,0.08),0_12px_30px_-20px_rgba(24,59,43,0.35)] backdrop-blur-md",
        )}
      >
        <nav aria-label="Main" className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 md:h-[84px]">
          <Logo tone={light ? "light" : "dark"} />

          <ul className="hidden items-center gap-8 lg:flex">
            {mainNav.map((item) => (
              <li key={item.href} onMouseEnter={"mega" in item ? openMega : () => setMegaOpen(false)}>
                {"mega" in item ? (
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      onClick={closeAll}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "group relative py-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] transition-colors",
                        light ? "text-ivory/90 hover:text-gold-light" : "text-forest hover:text-gold-deep",
                      )}
                    >
                      {item.label}
                      <span className={cn("absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-500", isActive(item.href) || megaOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMegaOpen((v) => !v)}
                      aria-expanded={megaOpen}
                      aria-controls="shop-mega-menu"
                      aria-label="Show shop categories"
                      className={cn("ml-1 grid h-8 w-6 place-items-center", light ? "text-ivory/80" : "text-forest/70")}
                    >
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", megaOpen && "rotate-180")} />
                    </button>
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "group relative py-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] transition-colors",
                      light ? "text-ivory/90 hover:text-gold-light" : "text-forest hover:text-gold-deep",
                    )}
                  >
                    {item.label}
                    <span className={cn("absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-500", isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className={cn("flex items-center gap-1", light ? "text-ivory" : "text-forest")}>
            <button type="button" onClick={() => { setMegaOpen(false); setSearchOpen((v) => !v); }} className="grid h-11 w-11 place-items-center transition-colors hover:text-gold" aria-label="Search products" aria-expanded={searchOpen}>
              <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </button>
            <button type="button" onClick={openDrawer} className="relative grid h-11 w-11 place-items-center transition-colors hover:text-gold" aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}>
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-bold text-forest-deep"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 76);
                setMenuOpen((v) => !v);
              }}
              className="grid h-11 w-11 place-items-center lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" strokeWidth={1.6} />}
            </button>
          </div>
        </nav>

        <div className="hidden lg:block" onMouseEnter={openMega}>
          <AnimatePresence>{megaOpen && <MegaMenu id="shop-mega-menu" onNavigate={closeAll} />}</AnimatePresence>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-x-0 top-full border-t border-forest/10 bg-ivory shadow-xl"
            >
              <form onSubmit={onSearch} role="search" className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-5 sm:px-8">
                <Search aria-hidden className="h-5 w-5 text-gold-deep" />
                <label htmlFor="site-search" className="sr-only">Search products</label>
                <input ref={searchRef} id="site-search" name="q" type="search" placeholder="Search hing, masalas, mustard oil…" className="h-12 min-w-0 flex-1 bg-transparent font-display text-2xl text-forest placeholder:text-ink/35 focus:outline-none" />
                <button type="submit" className="eyebrow text-gold-deep hover:text-forest">Search</button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise trap this fixed panel. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ top: menuTop }}
            className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-forest/10 bg-ivory lg:hidden"
          >
            <ul className="flex flex-col px-6 pt-4">
              {mainNav.map((item, i) => (
                <motion.li key={item.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.45 }} className="border-b border-forest/10">
                  {"mega" in item ? (
                    <>
                      <button type="button" onClick={() => setMobileShopOpen((v) => !v)} aria-expanded={mobileShopOpen} className="flex w-full items-center justify-between py-5 font-display text-3xl text-forest">
                        {item.label}
                        <ChevronDown className={cn("h-5 w-5 text-gold transition-transform", mobileShopOpen && "rotate-180")} />
                      </button>
                      {mobileShopOpen && (
                        <ul className="pb-4">
                          <li>
                            <Link href="/shop" onClick={closeAll} className="block py-2.5 pl-2 text-base text-forest">All Products</Link>
                          </li>
                          {catalog.categories.map((c) => (
                            <li key={c.id}>
                              <Link href={`/shop/${c.id}`} onClick={closeAll} className="block py-2.5 pl-2 text-base text-forest">{c.name}</Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link href={item.href} onClick={closeAll} aria-current={isActive(item.href) ? "page" : undefined} className="flex items-center justify-between py-5 font-display text-3xl text-forest">
                      {item.label}
                      <span aria-hidden className="text-base text-gold">→</span>
                    </Link>
                  )}
                </motion.li>
              ))}
            </ul>
            <div className="px-6 py-8">
              <Link href="/cart" onClick={closeAll} className="eyebrow text-gold-deep">View cart ({count})</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
