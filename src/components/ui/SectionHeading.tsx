import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const light = tone === "light";
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          className={cn(
            "eyebrow flex items-center gap-3",
            align === "center" && "justify-center",
            light ? "text-gold" : "text-gold-deep",
          )}
        >
          <span aria-hidden className="inline-block h-px w-8 bg-current opacity-60" />
          {eyebrow}
          {align === "center" && <span aria-hidden className="inline-block h-px w-8 bg-current opacity-60" />}
        </p>
      )}
      <Heading
        className={cn(
          "mt-4 text-4xl leading-[1.05] sm:text-5xl lg:text-[3.6rem]",
          light ? "text-ivory" : "text-forest",
        )}
      >
        {title}
      </Heading>
      {intro && (
        <div className={cn("mt-5 text-base leading-relaxed sm:text-lg", light ? "text-ivory/75" : "text-ink/70")}>
          {intro}
        </div>
      )}
    </div>
  );
}
