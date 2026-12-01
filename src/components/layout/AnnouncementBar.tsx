import Link from "next/link";
import type { EditableSettings } from "@/config/site";

export function AnnouncementBar({ announcement }: { announcement: EditableSettings["announcement"] }) {
  const { enabled, text, href } = announcement;
  if (!enabled || !text) return null;
  const content = (
    <span className="inline-flex items-center justify-center gap-2 text-balance sm:gap-3 sm:whitespace-nowrap">
      <span aria-hidden className="hidden text-gold sm:inline">✦</span>
      {text}
      <span aria-hidden className="hidden text-gold sm:inline">✦</span>
    </span>
  );
  return (
    <div className="relative z-50 bg-forest-deep text-center text-[0.6rem] font-medium uppercase leading-snug tracking-[0.12em] text-ivory/85 sm:text-[0.68rem] sm:tracking-[0.24em]">
      <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-center px-6 py-2 sm:h-9 sm:py-0">
        {href ? (
          <Link href={href} className="transition-colors hover:text-gold-light">
            {content}
          </Link>
        ) : (
          content
        )}
      </div>
    </div>
  );
}
