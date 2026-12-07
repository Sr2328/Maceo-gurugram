import { phoneDisplay, phoneHref, topBar } from "@/lib/maceo-content";

export function TopBar() {
  return (
    <div className="bg-foreground text-background">
      <div className="mx-auto flex min-h-10 max-w-[120rem] items-center justify-between gap-4 px-5 py-2 text-xs font-medium sm:px-8 sm:text-sm lg:px-10">
        <p className="flex items-center gap-2.5">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
          <span>{topBar.status}</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <a
            href={phoneHref}
            className="hidden font-semibold hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline"
          >
            {phoneDisplay}
          </a>
        </p>

        <p className="hidden items-center gap-4 md:flex">
          <span>{topBar.area}</span>
          <span aria-hidden="true" className="h-4 w-px bg-background/30" />
          <span className="text-background/70">{topBar.hours}</span>
        </p>

        <a href={phoneHref} className="font-semibold sm:hidden">
          Call
        </a>
      </div>
    </div>
  );
}