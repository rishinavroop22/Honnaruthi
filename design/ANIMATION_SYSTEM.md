# Animation system

Library ownership is set in `CLAUDE.md`: GSAP for scroll and sequences, Motion for UI state, R3F/Three only for the route map, Lenis for scroll smoothing. Component sources are in [COMPONENT_REFERENCES.md](COMPONENT_REFERENCES.md).

## Motion tokens

| Token | Value | Use |
|---|---|---|
| `instant` | 120 ms | Press, toggle, focus |
| `quick` | 200 ms | Hover, menu items, tooltips |
| `base` | 320 ms | Cards, accordions, filters |
| `reveal` | 600 ms | Section and text reveals |
| `cinematic` | 900 ms | Page transition, hero entrance |
| `stagger` | 40 ms (chars) / 80 ms (items), max 8 items | |

| Easing | Curve | Feel |
|---|---|---|
| `out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Arrivals, reveals (default) |
| `in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Moves between rests, wipes |
| `in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Exits only |
| `spring` (Motion) | `{ stiffness: 400, damping: 32 }` | Magnetic button, cards |
| Scroll scrub | `scrub: 0.6`, linear | Anything tied to the scrollbar |

**Speed-line motif:** reveals wipe in **left to right**, like the logo's speed lines: a `clip-path: inset()` wipe or line-draw. This is the one house transition; don't mix in fades from below everywhere.

## Scroll behaviour

- Lenis on desktop pointer devices only (`(pointer: fine)` and no reduced motion), `lerp: 0.1`. Native scroll on touch.
- Lenis drives `gsap.ticker`; `ScrollTrigger.update` runs on each Lenis scroll event; `lagSmoothing(0)`.
- Pinned sections: at most **one per page**, never longer than 250 vh, and always skippable with keyboard and anchor links (on Home the one pin is the Cargo Orbit hero).
- No scroll-jacking (no wheel-to-section snapping).

## Page transitions

React 19.3 `<ViewTransition>` + Next 16 `<Link transitionTypes>` (see `node_modules/next/dist/docs/app/guides/view-transitions.md`):
- Default: a 900 ms navy panel **wipes left to right** across the page (the speed-line motif), with the new page fading in under it.
- Category card → category page: shared-element morph of the category image (`name` per category).
- Reduced motion: crossfade only.

## Effect research: purpose, placement, verdict

| # | Effect | Purpose here | Where | Implementation | Verdict |
|---|---|---|---|---|---|
| E1 | Cinematic page transition | Brand continuity between pages | All routes | ViewTransition + CSS wipe | **Use** |
| E2 | Scroll-controlled video | Show the packing process frame by frame | Home "How we pack" (desktop) | Image sequence on `<canvas>` scrubbed by ScrollTrigger (video seeking is janky); stills on mobile | **Use, desktop only**; needs a real shoot |
| E3 | Interactive 3D Earth | Homepage hero: cargo orbiting Earth from Mysore | Home hero only | R3F + Drei; see "Cargo Orbit" below | **Use, home hero only** (owner request, 2026-12-13). Was "skip"; the weight risks are handled by the budget below |
| E4 | Animated trade routes | Show reach from Mysore to confirmed destinations | Home global band, Global Presence | Aceternity World Map (SVG + Motion) or Magic UI Globe (cobe, about 5 kB WebGL) as an enhancement; routes drawn with an SVG `pathLength` scrub | **Use**, confirmed countries only |
| E5 | Scroll-driven 3D camera | Fly around the exploded parcel | Home signature section | R3F + Drei `ScrollControls`, or GSAP-driven camera on a low-poly GLB | **Use, one place**, with a 2D layered-SVG fallback |
| E6 | WebGL image distortion | — | — | — | **Skip**: decorative; hurts photo clarity, which is our proof |
| E7 | Shader image reveal | — | — | Replace with a clip-path wipe (E1 motif) | **Skip** shaders; use the CSS wipe |
| E8 | Kinetic typography | Hero line and section titles land with weight | Page h1s | React Bits SplitText (GSAP), by line not by char for long titles | **Use**, h1 only |
| E9 | Magnetic button | Draw attention to the one CTA | "Get a quote" | React Bits Magnet, desktop only, 0.3 strength | **Use, one per view** |
| E10 | Contextual cursor | — | — | — | **Skip**: customers are on phones; adds nothing to trust |
| E11 | Horizontal scroll | Browse the 12 shipping categories | Home "What we ship" rail | Native `overflow-x` with scroll snap (touch-native); GSAP pin on desktop is optional | **Use native**, no pinning |
| E12 | Sticky storytelling | Explain pickup → pack → paperwork → delivered | Home, Export services | CSS `position: sticky` + ScrollTrigger to swap media; Aceternity Sticky Scroll Reveal as a base | **Use** |
| E13 | Parallax depth | Separate the parcel layers in the exploded view | Signature section only | GSAP `yPercent` on layered SVG/PNG | **Use only inside E5's fallback** |
| E14 | Fullscreen animated navigation | Large, easy targets on mobile | Menu < `lg` | Motion `AnimatePresence`, link list staggered 60 ms; React Bits FlowingMenu as a reference (swap its Hugeicons for Lucide) | **Use** |
| E15 | Interactive product gallery | See how a category is packed (before / after) | Category detail pages | Embla-style swipe gallery or shadcn Carousel + Motion | **Use** |
| E16 | Smooth product filtering | Find a category fast ("food", "fragile", "documents") | What We Ship | Motion `layout` + `AnimatePresence` on the grid, URL-synced filters | **Use** |
| E17 | Micro-interactions | Feedback and reassurance | Forms, copy-tracking-number, quote steps | Motion; checkmark draw on submit; number ticker only for verified figures | **Use** |

## Signature: "Cargo Orbit" homepage hero

The owner's reference is a screen recording of a space-debris story (`Screen Recording 2026-12-13 234111.mp4`, 32 s, not in the repo). We take its **techniques**: blueprint wireframe sphere, orbits drawing in, a camera pull-back from the atmosphere, labelled objects on orbits. We don't copy its look: theirs is black and red space HUD, ours is navy and teal cargo.

**Idea:** the orbits are shipping lanes. Parcels, cartons and the logo's plane travel on them around the Earth, each lane leaving India from Mysore.

| Beat | Scroll (pinned 250 vh) | What happens | Reference beat |
|---|---|---|---|
| 0. Load | before scroll, ≤ 1.2 s | Navy blueprint grid; a wireframe globe (lat/long rings) draws in with the left-to-right speed-line wipe. Skippable, never blocks. | Wireframe sphere on a grid |
| 1. Open | 0–20% | The Earth fades into the wireframe. Camera close on the **atmosphere edge over South India**; Mysore marked with a teal pin. h1 "Packed in Mysore. Opened anywhere." line-reveals. | Pull-back from the limb |
| 2. Lanes | 20–50% | Camera pulls back to the full globe. 4–6 teal **cargo lanes** (tilted ellipses) draw from Mysore. **Instanced parcels** (low-poly boxes with the navy tape stripe) start moving along them. | Orbits drawing in |
| 3. Manifest | 50–75% | Each lane gets a small callout (IBM Plex Mono, teal 1 px box, like the reference's red satellite box): `SPICES & SWEETS → <confirmed city>`. One callout at a time; text from the owner's category list. | Labelled satellite callout |
| 4. Settle | 75–100% | Globe shifts right, slowly turning; lanes keep running; the quote CTA and "What can I send?" slide in on the left. Pin releases into "What we ship". | Event caption beside the Earth |

**Honesty rules:** destinations on callouts = confirmed countries only; no fake "live" counters; the reference's "trajectory simulation 100%" terminal is **not** copied (it would read as invented tracking data). If we want the loading beat, it shows the real service steps: `Pickup · Packed · Documents · Dispatched`.

**Build:**
- One R3F `<Canvas>` loaded with `next/dynamic` (`ssr: false`), `dpr={[1, 1.75]}`, `frameloop="demand"` when paused.
- Earth: sphere, NASA Blue Marble day map (2k WebP/KTX2 on mobile, 4k on desktop), a fresnel atmosphere shader in teal-tinted blue, no cloud layer at first.
- Wireframe: Drei `<Line>` rings (lat/long), fading out as the texture fades in.
- Lanes: tilted ellipses as `EllipseCurve` → Drei `<Line>`; drawn by animating `dashOffset` / line segments.
- Cargo: one `InstancedMesh` of rounded boxes (about 40 desktop / 16 mobile); positions sampled along each curve per frame. Flights: two small planes per lane (two instanced meshes: white fuselage, teal wings and tail), flying just above the parcels and faster than them (added at the owner's request). Swap in an extruded version of the logo plane once a vector logo arrives.
- Callouts: Drei `<Html>` (max 1 visible), or plain DOM positioned from projected coordinates.
- Scroll: GSAP ScrollTrigger `scrub` drives one master timeline: camera position/fov, wireframe opacity, lane draw, callout index. Lenis on desktop.
- Pause rendering when the hero is off-screen (IntersectionObserver).

**Fallbacks:**
- `prefers-reduced-motion`: no pin; a static rendered still of beat 4 plus text.
- Phones: same scene at lower DPR and fewer parcels **if** it holds 50 fps on a mid-range Android in testing; otherwise a 6 s pre-rendered loop (WebM/MP4, ≤ 1.5 MB) of beats 2–4 with a poster.
- No WebGL: the poster still.

**Budget for this hero:** 3D chunk ≤ 250 kB gzip (three + R3F + Drei pieces used); textures ≤ 1.2 MB desktop / 400 kB mobile; LCP element is the h1 text, not the canvas.

## Signature: "The Journey", a slide story from pickup to delivery

Owner request, 2026-12-13: a motion-graphics, slide-by-slide story that follows one parcel from pickup through loading, transit and unloading to the customer's door.

**Format:** fullscreen slides. The **parcel is the main character**: it stays near the centre of every slide and is handed from scene to scene, so the story reads as one continuous shot. A top progress rail made of the logo's speed lines fills as chapters pass, and chapter names on it are clickable.

| # | Chapter | Motion graphic (flat vector, navy / teal / kraft) | Confirm |
|---|---|---|---|
| 1 | **Book** | A phone shows a WhatsApp message / quote form; a confirmation tick draws in | Booking channels |
| 2 | **Doorstep pickup** | Map of Mysore · Bangalore · Coorg · Mandya; a van drives the route to a house; the family hands over a bag of sweets and spices | Pickup cities, vehicle livery |
| 3 | **Check & weigh** | Items slide onto a scale; the weight counts up; a prohibited-items checklist ticks (no batteries, no magnets) | Process, rules |
| 4 | **Pack** | Layer by layer: sealed pouch → bubble wrap → inner box → carton → tape (the exploded parcel, run in reverse) | Packing method per category |
| 5 | **Document & label** | Invoice and customs declaration stamp in; the label prints and sticks on; the tracking ID types out | Documents, tracking |
| 6 | **Load out** | Cartons stack into the van; the van drives to the airport hub | Hub / partner |
| 7 | **In the air** (or sea, for cargo) | Cargo loaded into a ULD / container; the plane from the logo takes off; the view zooms out to the **Cargo Orbit** globe, linking back to the hero | Air vs sea, carriers |
| 8 | **Customs at destination** | The parcel passes a scanner; a "cleared" stamp lands | Who handles clearance |
| 9 | **Unload & last mile** | The container door opens; the parcel is unloaded onto a local delivery vehicle; a city skyline slides in | Partner couriers |
| 10 | **Delivered, your way** | Doorstep handover at the time or place the customer chose; the box opens and the same sweets from chapter 2 appear | Delivery options (doorstep, pickup point, time slots) |

Each chapter: one `h2` (≤ 6 words), one sentence of body copy, one motion-graphic loop of 2–4 s that plays once on arrival, then holds.

**Interaction:**
- Desktop: one pinned stage; scroll moves the slides **horizontally** (GSAP `ScrollTrigger` + a horizontal `x` tween, `snap` to each chapter). The arrow keys, the rail and Next/Previous buttons jump between chapters. "Skip to quote" is always visible.
- Phones: **Instagram-story format** (customers arrive from Instagram): full-height slides, tap the right side for next and the left for back, swipe; the progress rail becomes story bars at the top. Native scroll-snap as the base, so it works even without JS.
- Reduced motion: every slide shows its final frame; no auto-motion; buttons only.
- Each chapter has an anchor (`/journey#pack`) for sharing and for links from category pages.

**Build:**
- Scenes as **inline SVG** (one component per chapter) animated by one GSAP timeline per chapter (`gsap.timeline({ paused: true })`), played on enter and reset when far away. Line drawing and shape morphs use `DrawSVGPlugin` and `MorphSVGPlugin`, which are already in the installed `gsap` package (no-charge Standard License, checked 2026-12-13).
- The parcel is a single SVG element moved between chapter positions with GSAP `Flip` for continuity.
- **Prototype (2026-12-14), how it is actually built:** `app/journey/page.tsx`, `components/journey/` (`journey-story.tsx`, `scenes.tsx`), chapter copy in `lib/journey/chapters.ts`. Each scene draws the parcel itself, in the same kraft-and-teal style, rather than one shared element moved with `Flip`, which keeps every slide readable on its own under reduced motion and without JS. Scene markup is the final frame and the animations are `from` tweens. Pinning starts at `md`, and the side-by-side layout starts at `lg`. Snap has `inertia: false` so each step moves one chapter. Every slide shows a "Placeholder step · to confirm" line until the owner confirms the process (missing business information 11b).
- **Superseded the same day (owner: "not premium, too much animation").** The horizontal pinned slide story and the GSAP SVG scenes are removed. `/journey` is now a calm vertical page: an intro with a step index, then one row per chapter (text beside a 3D stage, alternating sides). Motion (`motion/react`) does all of it: each stage rises in once (0.9 s, `--ease-out-brand`), the parcel turns into place once on a soft spring, and stages lean up to 9° towards a mouse pointer. Nothing loops and nothing is scroll-scrubbed. Under reduced motion (`MotionConfig reducedMotion="user"`, `useReducedMotion`) everything appears in its final position and pointer tilt is off. GSAP is now used only by the Cargo Orbit hero.
- **Current build (2026-12-14, later):** the owner asked for the slide story back and for real video instead of 3D. `/journey` is again a slide story (`components/journey/journey-story.tsx`): pinned and scroll-driven with GSAP from `md` with motion allowed (snap one step at a time), and a native swipe strip otherwise; a segmented progress bar, Prev/Next, arrow keys and `#step` deep links. Each step shows real footage (see DESIGN_SYSTEM.md, Journey footage). The CSS-3D scenes are removed. Motion is used only for the text and stills rising in.
- No video, no WebGL inside the Journey (chapter 7's globe is a 2D SVG callback to the hero, not a second canvas), so it stays light on phones.
- Optional later: export scenes to Lottie for social reels. The LottieFiles Creator connector is configured but its tools failed to load this session.

**Where it lives:**
- Full story: its own page, **`/journey`** ("How it works"). The story is the whole page, so this page is exempt from the 250 vh pin limit, but it keeps chapter anchors and "Skip to quote".
- Homepage: section 4 becomes a **4-slide teaser** (Pickup → Pack → Fly → Delivered) using the same scenes, ending in "See the whole journey →".

## Page roadmap (build order)

| Phase | Page | Animations |
|---|---|---|
| 1 | Global shell | E1, E14, Lenis setup, reduced-motion switches |
| 1 | Home | Cargo Orbit hero (E3, with fallbacks), E8, E11 categories, E12 process, E9 CTA |
| 2 | Home signature | E5 exploded parcel (+ E13 fallback), E2 if footage exists. The separate E4 route band is dropped from Home (the hero covers it) |
| 2 | What We Ship + category detail | E16, E15, shared-element E1 |
| 2 | The Journey (`/journey`) + homepage teaser | Built 2026-12-14 as a vertical page with Motion 3D stages (see the superseded note above) |
| 3 | Export / Import services | E12, linking into Journey chapters |
| 3 | Global Presence | E4 full, with a destination list |
| 3 | About | Year timeline (2017 →), E8 |
| 3 | Quality, Contact, Quote | E17 only: calm pages |

## Performance budget

- Per page: JS ≤ 200 kB gzip before the 3D chunk; 3D chunk ≤ 250 kB, loaded with `next/dynamic` when in view.
- LCP < 2.5 s on a throttled mid-range phone; CLS < 0.05; INP < 200 ms.
- No more than one WebGL context on any page; pause it when off-screen.
- Animate `transform`, `opacity`, `clip-path` only.

## Update 2026-12-15: added motion (owner approved 18 items)

Site-wide
- Page change: the logo's speed streaks sweep across (0.6 s) while the page fades in (`app/template.tsx`).
- Header: fixed; navy backing after 80 px; hides reading down, returns on the way up; never hides while the hero is on screen or under reduced motion (`components/header-shell.tsx`).
- Proof figures count up once to the exact confirmed figure; top rules draw in (`components/proof-row.tsx`). Screen readers always get the true figure.
- Quote button: a paper plane leaves the icon on hover; press scales to 0.97 (`components/whatsapp.tsx`).
- Homepage "What we ship" cards come in staggered; icons tilt on hover (`components/reveal.tsx`).
- Inner-page titles rise line by line behind a mask (GSAP SplitText) with a teal rule drawn underneath, on in-site page changes only (`components/intro-reveal.tsx`).
- Track page: dots run from Mysore to a pin abroad (`components/transit-line.tsx`).
- How we pack: a line-drawn box closes its flaps and gets taped as you scroll (`components/home/packed-box.tsx`).

Cargo Orbit hero (all off or still under reduced motion; lighter on phones)
- Loader: the logo's streaks run until the globe's first frame.
- Mysore pulse rings; planes leave fading trails; destination bursts and an "Opened in <country> · <real local time>" label; the lane callout shows the real local time.
- Close: routes light up to all eight popular destinations; "From Mysore to 200+ countries".
- Cursor tilt (desktop), sparse stars, an idle sway before scrolling.
- NASA Black Marble city lights on the night side; procedural drifting clouds (NASA's cloud map is no longer published).
- Hand-off: the pin lengthens to 300%; after the story (86%) the globe centres, then shrinks into the globe of the header logo, which swells as it lands.
