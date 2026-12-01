"use client";

import { useEffect, useSyncExternalStore } from "react";

const KEY = "tga-recently-viewed";
const EVENT = "tga-recently-viewed";
const MAX = 12;

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Records a product view (kept only in this browser's local storage). */
export function useRecordRecentlyViewed(slug: string) {
  useEffect(() => {
    try {
      const list = (JSON.parse(read()) as string[]).filter((s) => s !== slug);
      window.localStorage.setItem(KEY, JSON.stringify([slug, ...list].slice(0, MAX)));
      window.dispatchEvent(new Event(EVENT));
    } catch {
      /* ignore */
    }
  }, [slug]);
}

/** Recently viewed product slugs, most recent first. Empty during server rendering. */
export function useRecentlyViewed(): string[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}
