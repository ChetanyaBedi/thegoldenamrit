"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EditableSettings } from "@/config/site";
import type { Catalog } from "@/types/product";

interface StoreData {
  catalog: Catalog;
  settings: EditableSettings;
}

const CatalogContext = createContext<StoreData | null>(null);

/** Makes the (server-loaded, cached) catalogue and site settings available to client components. */
export function CatalogProvider({ catalog, settings, children }: StoreData & { children: ReactNode }) {
  return <CatalogContext.Provider value={{ catalog, settings }}>{children}</CatalogContext.Provider>;
}

export function useStoreData(): StoreData {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useStoreData must be used inside <CatalogProvider>.");
  return ctx;
}

export function useCatalog(): Catalog {
  return useStoreData().catalog;
}
