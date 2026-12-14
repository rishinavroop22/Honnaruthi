@AGENTS.md

# Frontend workflow

Next.js 16 (App Router) · React 19.3 · TypeScript · Tailwind v4 · shadcn/ui (`base-nova`, Base UI) · Lucide.
Read `node_modules/next/dist/docs/` before using a Next.js API you are unsure of; use Context7 for any other library's current API.

## Project: Honnaruti International Courier & Cargo (Mysore, since 2017)

An outbound courier and cargo service, not a goods trader. Read the relevant file in `design/` before building any page:

| File | Read it for |
|---|---|
| `design/CREATIVE_DIRECTION.md` | The chosen concept ("Packed Here, Opened There") and what to avoid |
| `design/DESIGN_SYSTEM.md` | Colours (with contrast), fonts, spacing, grid, components, accessibility |
| `design/ANIMATION_SYSTEM.md` | Motion tokens, effects E1–E17, the two signatures (Cargo Orbit hero, The Journey slide story), roadmap, performance budget |
| `design/PAGE_ARCHITECTURE.md` | Routes and section-by-section layout of all 11 pages (incl. `/journey`) |
| `design/COMPONENT_REFERENCES.md` | Registry components to start from, and install rules |
| `design/ASSET_REQUIREMENTS.md` | Assets, Phase 3 dependencies, **missing business information** |
| `design/DESIGN_RESEARCH.md` | Inspected reference sites and verified business facts |

Never invent business facts (countries, numbers, certifications, reviews, prices, rules). Use a visible placeholder and list it as missing.

## Design skills, in this order

1. **Build** new screens and sections with `/frontend-design:frontend-design`. Before building a section, look for references with `/21st` or the shadcn registries below.
2. **Refine** visuals with `/impeccable` (run `/impeccable init` once, seeding its DESIGN.md from `design/DESIGN_SYSTEM.md`, then `critique`, `polish`, `audit`). Triage every impeccable hook finding: fix it, or add the narrowest `ignore-value` and say so.
3. **De-genericise** with `/unslop`: remove purple gradients, glows, gradient text, emoji labels, glossy blobs, tracked uppercase labels and uneven spacing.

Never ship the starter look: replace Geist and the neutral palette with the fonts and colours in `design/DESIGN_SYSTEM.md`.

## Animation: one library per job

| Job | Use | Skill |
|---|---|---|
| Scroll-linked sequences, pinning, timelines, text splitting | GSAP + ScrollTrigger via `useGSAP` | `/gsap-react`, `/gsap-scrolltrigger`, `/gsap-timeline` |
| Hover, press, mount/unmount, layout and state transitions | Motion (`motion/react`) | `/motion-design`, `/animate` |
| 3D, only where it carries meaning (product, data, story) | Three.js via React Three Fiber + Drei | `/threejs-react-three-fiber`, `/threejs-performance` |
| Smooth scrolling | Lenis (`lenis/react`), driven by `gsap.ticker`, with `ScrollTrigger.update` on scroll | |

- Never animate the same element with GSAP and Motion.
- Animate `transform` and `opacity` only; respect `prefers-reduced-motion` (`gsap.matchMedia()`, Motion's `useReducedMotion`), and turn Lenis off under it.
- Anything using GSAP, Motion, Lenis or `<Canvas>` is a client component (`"use client"`); load heavy 3D with `next/dynamic` and `ssr: false`, and keep the page usable before it loads.
- Register plugins once: `gsap.registerPlugin(ScrollTrigger, useGSAP)`.
- Do not upgrade React to 19.4+ until `@react-three/fiber` allows it (its peer range is `<19.4`).

## Components

- Add shadcn components with `npx shadcn@latest add <name>`. Third-party registries: `@magicui/<name>`, `@aceternity/<name>`, `@react-bits/<Name>-TS-TW`. Read the code after adding it and restyle it to the design system; never leave a registry default as-is.
- Class merging is `cn` from `@/lib/utils`. Icons come from `lucide-react` only, imported by name.
- References for direction, not copying: 21st.dev, Awwwards, Codrops, GSAP Showcase.

## Verify in a browser

After every visible change, run `npm run dev` and check the page with Playwright MCP: screenshots at 375, 768 and 1440 px wide, the console free of errors, scroll animations reviewed by stepping through the scroll, and reduced motion tested by emulating it. Use `/break-ui` for worst-case content. Before calling work done: `npx tsc --noEmit`, `npm run lint`, `npm run build`.
