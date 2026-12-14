import { cn } from "@/lib/utils";

export function BrandMark({ inverse = false, showTag = false }: { inverse?: boolean; showTag?: boolean }) {
  return (
    <a
      href="#top"
      aria-label="Maceo home"
      className={cn(
        "group inline-flex min-h-11 items-center gap-2 rounded-full font-['Open_Sans',sans-serif] sm:gap-2.5",
        "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-3 motion-safe:duration-700",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        inverse ? "text-background" : "text-foreground",
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-full border border-current text-sm transition-transform duration-500 motion-safe:group-hover:rotate-[360deg] sm:size-9">
        M
      </span>
      <span className="text-xl font-normal leading-none tracking-[-0.045em] sm:text-2xl">Maceo</span>
      {showTag ? (
        <span className={cn("hidden self-end pb-2.5 text-xs sm:inline", inverse ? "text-background/70" : "text-muted-foreground")}>
          by TARC
        </span>
      ) : null}
    </a>
  );
}