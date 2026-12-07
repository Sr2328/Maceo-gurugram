import { ArrowRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type PillVariant = "solid" | "primary" | "glass" | "dark";

const pillBase =
  "group inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full text-base font-semibold tracking-tight transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const pillVariants: Record<PillVariant, string> = {
  solid: "h-14 min-h-11 bg-foreground px-7 text-background hover:bg-foreground/90",
  primary: "h-14 min-h-11 bg-primary px-7 text-primary-foreground hover:bg-primary/90",
  glass:
    "h-14 min-h-11 border border-primary-foreground/25 bg-primary-foreground/15 px-7 text-primary-foreground backdrop-blur-md hover:bg-primary-foreground hover:text-foreground",
  dark: "h-14 min-h-11 bg-foreground pl-2 pr-7 text-background hover:bg-foreground/90",
};

type PillCtaProps = {
  href: string;
  children: React.ReactNode;
  variant?: PillVariant;
  className?: string;
};

export function PillCta({ href, children, variant = "solid", className }: PillCtaProps) {
  const external = href.startsWith("http");

  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      data-cta
      className={cn(pillBase, pillVariants[variant], className)}
    >
      {variant === "dark" ? (
        <>
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:rotate-45">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
          {children}
        </>
      ) : (
        <>
          {children}
          <ArrowRight
            aria-hidden="true"
            className="size-5 transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-1"
          />
        </>
      )}
    </a>
  );
}