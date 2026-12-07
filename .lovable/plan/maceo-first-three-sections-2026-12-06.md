# Maceo — first three sections

## Scope
Build the fixed navigation, coral hero, scrolling fact marquee, and About Maceo/stat rows on the home page. Use the screenshots only as layout references; keep the Maceo brand, copy, colors, and typography from the written brief. Do not add later sections.

## Implementation
- Adapt the supplied Vite/React intent to the project's existing TanStack Start home route and Tailwind v4 design system.
- Define the Maceo palette, Jost typography, and shared layout treatments in `src/styles.css`; use semantic tokens in page markup.
- Implement the sticky responsive navigation, full-screen mobile menu, call/WhatsApp actions, hero credentials, infinite feature marquee, About copy, and four animated stats.
- Use GSAP/ScrollTrigger for scroll-linked parallax, marquee velocity, word reveal, and counters; use Motion for menu and hero entrance states, with reduced-motion fallbacks.
- Set unique home-page metadata and add a focused test for the requested property/stat facts.

## Technical details
The repository is TanStack Start rather than the Vite `App.tsx` structure mentioned in the brief, so the page will live in `src/routes/index.tsx`. New animation packages will be installed only if not already available. No backend or later-page content is in scope.

## Review
Check desktop and narrow mobile layouts, navigation/menu actions, motion and reduced-motion behavior, and the four displayed stats.
