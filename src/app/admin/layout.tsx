import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · The Golden Amrit" },
  robots: { index: false, follow: false },
};

/** Admin pages depend on the session cookie, so they are never prefetched ahead of navigation. */
export const prefetch = "force-disabled";

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-screen bg-[#F7F2E6] text-ink">{children}</div>;
}
