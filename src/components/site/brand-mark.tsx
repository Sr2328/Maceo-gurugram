import { cn } from "@/lib/utils";

export function BrandMark({ inverse = false, showTag = false }: { inverse?: boolean; showTag?: boolean }) {
  return (
    <a
      href="#top"
      aria-label="Maceo home"
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        inverse ? "text-background" : "text-foreground",
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-full border border-current text-sm font-medium">
        M
      </span>
      <span className="text-2xl font-semibold tracking-tight">Maceo</span>
      {showTag ? (
        <span className="hidden self-end pb-2 text-xs font-medium text-muted-foreground sm:inline">
          by TARC
        </span>
      ) : null}
    </a>
  );
}