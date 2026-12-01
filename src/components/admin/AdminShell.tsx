"use client";

import { BookOpen, ExternalLink, FileText, LayoutDashboard, LogOut, Package, ShoppingCart, Star, Tags, TicketPercent, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { Emblem } from "@/components/ui/Logo";
import type { AdminRole } from "@/lib/repos/users";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: typeof Package; roles: AdminRole[] }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "manager", "staff"] },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, roles: ["owner", "manager", "staff"] },
  { href: "/admin/products", label: "Products", icon: Package, roles: ["owner", "manager"] },
  { href: "/admin/categories", label: "Categories", icon: Tags, roles: ["owner", "manager"] },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent, roles: ["owner", "manager"] },
  { href: "/admin/reviews", label: "Reviews", icon: Star, roles: ["owner", "manager"] },
  { href: "/admin/recipes", label: "Recipes", icon: BookOpen, roles: ["owner", "manager"] },
  { href: "/admin/content", label: "Content", icon: FileText, roles: ["owner", "manager"] },
  { href: "/admin/users", label: "Admin users", icon: Users, roles: ["owner"] },
];

export function AdminShell({ user, children }: { user: { name: string; email: string; role: AdminRole }; children: ReactNode }) {
  const pathname = usePathname();
  const items = NAV.filter((n) => n.roles.includes(user.role));
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[240px_1fr]">
      <aside className="bg-forest-deep text-ivory lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-3 px-5 py-5">
          <Emblem className="h-9 w-9" />
          <div className="leading-tight">
            <p className="font-display text-lg">Golden Amrit</p>
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-gold">Admin</p>
          </div>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {items.map((n) => {
              const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 whitespace-nowrap px-3 py-2.5 text-sm transition-colors", active ? "bg-ivory/10 text-gold-light" : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory")}>
                    <n.icon className="h-4 w-4" /> {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden border-t border-ivory/10 px-5 py-4 text-xs text-ivory/60 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <p className="truncate text-ivory">{user.name}</p>
          <p className="truncate">{user.email} · {user.role}</p>
          <div className="mt-3 flex items-center justify-between">
            <Link href="/" target="_blank" className="flex items-center gap-1 hover:text-gold-light">Storefront <ExternalLink className="h-3 w-3" /></Link>
            <form action={logoutAction}>
              <button type="submit" className="flex items-center gap-1 hover:text-gold-light"><LogOut className="h-3 w-3" /> Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-end gap-4 border-b border-forest/10 px-5 py-2 text-xs lg:hidden">
          <span className="text-ink/60">{user.email}</span>
          <form action={logoutAction}><button type="submit" className="text-forest underline">Sign out</button></form>
        </div>
        <main className="px-5 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
