import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CartProvider } from "@/context/CartContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getCatalog } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/storefront";

/** Storefront shell: catalogue + settings (cached, tag-revalidated by admin edits), nav, cart and footer. */
export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [catalog, settings] = await Promise.all([getCatalog(), getSiteSettings()]);
  return (
    <CatalogProvider catalog={catalog} settings={settings}>
      <CartProvider>
        <a href="#main" className="sr-only z-[100] bg-gold px-4 py-2 text-forest-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <AnnouncementBar announcement={settings.announcement} />
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <CartDrawer />
        <WhatsAppButton />
      </CartProvider>
    </CatalogProvider>
  );
}
