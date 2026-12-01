"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useStoreData } from "@/context/CatalogContext";
import { whatsappLink } from "@/lib/utils";

/** Floating WhatsApp button for general enquiries. Hidden until a number is configured. */
export function WhatsAppButton() {
  // The pathname is URL data, so it is read inside <Suspense> (keeps dynamic routes prerenderable).
  return (
    <Suspense fallback={null}>
      <WhatsAppButtonInner />
    </Suspense>
  );
}

function WhatsAppButtonInner() {
  const { settings } = useStoreData();
  const pathname = usePathname();
  const href = whatsappLink(settings.contact.whatsapp, "Hello The Golden Amrit, I have a question.");
  if (!href || pathname.startsWith("/checkout")) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-forest text-gold shadow-[0_12px_30px_-8px_rgba(14,37,25,0.6)] ring-1 ring-gold/40 transition-transform duration-500 hover:scale-105"
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle className="h-6 w-6" strokeWidth={1.6} />
    </a>
  );
}
