import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline-light" | "dark";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 overflow-hidden font-sans font-semibold uppercase tracking-[0.16em] transition-all duration-500 ease-[var(--ease-luxe)] disabled:opacity-50 disabled:pointer-events-none select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-gold text-forest-deep hover:bg-gold-light shadow-[0_10px_30px_-12px_rgba(201,162,74,0.7)] hover:shadow-[0_16px_40px_-14px_rgba(201,162,74,0.9)]",
  secondary: "bg-forest text-ivory hover:bg-forest-soft",
  dark: "bg-brown-deep text-ivory hover:bg-brown",
  ghost: "text-forest underline-offset-[6px] hover:underline decoration-gold",
  "outline-light":
    "border border-ivory/40 text-ivory hover:border-gold hover:text-gold-light bg-ivory/0 hover:bg-ivory/5 backdrop-blur-sm",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[0.68rem]",
  md: "h-12 px-6 text-[0.72rem]",
  lg: "h-14 px-8 text-[0.75rem]",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function buttonClasses({ variant = "primary", size = "md", className }: Omit<CommonProps, "children">) {
  return cn(base, variants[variant], sizes[size], variant === "ghost" && "h-auto px-0", className);
}

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & ComponentProps<"button">) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}
