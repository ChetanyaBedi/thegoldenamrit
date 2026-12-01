import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({
  as: Tag = "div",
  className,
  children,
  wide = false,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Tag className={cn("mx-auto w-full px-5 sm:px-8", wide ? "max-w-[1440px]" : "max-w-7xl", className)}>
      {children}
    </Tag>
  );
}
