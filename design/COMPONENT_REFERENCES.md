# Component and animation references

Each entry was checked to exist on 2026-12-13: registry items with `npx shadcn@latest view`, Codrops repos with the GitHub API, 21st items with the 21st MCP. **Nothing is installed yet.** Take structure and behaviour; restyle everything to [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Effect codes refer to [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md).

## The ten

| # | Reference | Source / install | Brings in | Used for | Adapt |
|---|---|---|---|---|---|
| 1 | **World Map** | `npx shadcn@latest add @aceternity/world-map` | `dotted-map`, `motion` | E4 route arcs from Mysore (home band, Global Presence) | Origin fixed to Mysore; ink background, teal arcs; draw arcs on view; add the text list beside it |
| 2 | **Globe** | `@magicui/globe` | `cobe` (small WebGL), `motion` | Optional E4 enhancement on desktop | Only if the 2D map feels flat; markers = confirmed countries; static image on mobile |
| 3 | **On-Scroll SVG Path Animations** (Codrops) | github.com/codrops/OnScrollPathAnimations, **MIT** | — (technique) | Route lines and the About timeline line drawing on scroll | Rebuild with ScrollTrigger + `pathLength` |
| 4 | **SplitText** | `@react-bits/SplitText-TS-TW` | `gsap`, `@gsap/react` (already installed) | E8 h1 reveals | Split by line for long headlines; clip-path wipe left to right |
| 5 | **Text Character Animations** (Codrops) | github.com/codrops/TextCharacterAnimations, **MIT** | — (technique) | Alternative styles for E8 | Pick one style site-wide |
| 6 | **Magnet** | `@react-bits/Magnet-TS-TW` | none | E9 "Get a quote" | Desktop only, low strength, disabled under reduced motion |
| 7 | **ScrollStack** | `@react-bits/ScrollStack-TS-TW` | none | Possible mobile form of the 4-step process | Use if the sticky story (8) is too heavy on phones |
| 8 | **Sticky Scroll Reveal** | `@aceternity/sticky-scroll-reveal` | `motion` | E12 Pickup → Packing → Paperwork → Delivered | Replace gradient panels with real photos; numbered `label`s |
| 9 | **FlowingMenu** | `@react-bits/FlowingMenu-TS-TW` | `@hugeicons/*` ⚠️ | E14 fullscreen menu reference | **Swap Hugeicons for Lucide** (one icon library rule) |
| 10 | **Delivery progress** (21st, id 37491, by ibrandify) | https://21st.dev/@ibrandify/components/delivery-progress | via 21st (uses 1 of 2 free code fetches/day) | Quote confirmation and a future tracking view | Keep the layout: stage list, timestamps, mono tracking ID. Use our fonts and colours |

## Also checked

- `@magicui/number-ticker` (motion): for **verified** numbers only.
- `@magicui/marquee`: destination-names ribbon; use sparingly.
- `@magicui/dotted-map` (`svg-dotted-map`): lighter alternative to #1 if arcs aren't needed.
- `@react-bits/ScrollVelocity-TS-TW`: ⚠️ declares `motion@^12`; the project has Motion 15. Skip, or rebuild with Motion 15 APIs.
- `@react-bits/TargetCursor-TS-TW`: exists, but custom cursors are skipped (E10).
- `@aceternity/github-globe`: not found under that name.
- 21st site sections, searched "logistics shipping hero": Paddle "Global selling hero" (serif headline, centred, two CTAs, logo row) is the closest tone to Concept C; Courier.com, Checkout.com, Payload also returned. Use them as layout references only.

## Rules when installing (Phase 3)

1. `npx shadcn@latest view <item>` first; read the code and dependencies.
2. Check its licence in the repo or registry before shipping (the Codrops repos above are MIT; confirm Aceternity's and React Bits' terms at install time).
3. Install, then restyle immediately: no registry-default gradients, glows or fonts left in.
4. Run `/impeccable` and `/unslop` on the section that uses it.
