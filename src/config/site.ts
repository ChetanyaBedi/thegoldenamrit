/**
 * Central brand configuration — the DEFAULTS.
 *
 * Announcement, contact details and social links can also be edited in
 * /admin/content once a database is connected; saved values override these.
 * Anything `null` is unknown business information and is never invented: the UI
 * shows a labelled placeholder or hides the element.
 */

export interface SocialLink {
  label: "Instagram" | "Facebook" | "YouTube" | "X" | "LinkedIn";
  href: string | null;
}

export interface EditableSettings {
  announcement: { enabled: boolean; text: string; href: string | null };
  contact: {
    email: string | null;
    phone: string | null;
    /** Digits only with country code, e.g. "91XXXXXXXXXX". Falls back to WHATSAPP_NUMBER env. */
    whatsapp: string | null;
    address: string | null;
    hours: string | null;
  };
  social: SocialLink[];
  legalName: string | null;
  /** Optional editorial banner on the homepage and /shop. Off by default; never used for invented offers. */
  promoBanner: PromoBanner;
}

export interface PromoBanner {
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  ctaLabel: string;
  href: string | null;
  image: { src: string; alt: string } | null;
}

export const siteConfig = {
  name: "The Golden Amrit",
  shortName: "Golden Amrit",
  tagline: "Bringing the Golden Essence of India to Your Kitchen.",
  description:
    "The Golden Amrit is a premium Indian kitchen essentials brand: authentic hing, spices and masalas, traditional cooking oils and whole ingredients.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  hero: {
    /**
     * Licensed cooking footage, e.g. { src: "/videos/hing-tadka.mp4", poster: "/images/hero/poster.jpg" }.
     * While `null`, the illustrated animated tadka scene is shown.
     */
    video: null as { src: string; poster?: string } | null,
  },
  content: {
    /** Set to false once every product in the catalogue is real, verified data */
    catalogueIsSample: true,
    testimonialsAreSample: true,
  },
};

export const defaultSettings: EditableSettings = {
  announcement: {
    enabled: true,
    text: "Discover Authentic Indian Flavours with The Golden Amrit",
    href: "/shop",
  },
  contact: {
    email: null,
    phone: null,
    whatsapp: null,
    address: null,
    hours: null,
  },
  social: [
    { label: "Instagram", href: null },
    { label: "Facebook", href: null },
    { label: "YouTube", href: null },
  ],
  legalName: null,
  promoBanner: {
    enabled: false,
    eyebrow: "",
    title: "",
    text: "",
    ctaLabel: "Shop now",
    href: null,
    image: null,
  },
};

/** Merge admin-saved settings over the defaults (shared by the storefront and /admin/content). */
export function mergeSettings(saved: Partial<EditableSettings> | null | undefined): EditableSettings {
  return {
    ...defaultSettings,
    ...saved,
    announcement: { ...defaultSettings.announcement, ...saved?.announcement },
    contact: { ...defaultSettings.contact, ...saved?.contact },
    social: saved?.social ?? defaultSettings.social,
    promoBanner: { ...defaultSettings.promoBanner, ...saved?.promoBanner },
  };
}
