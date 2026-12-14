# Creative direction

**Who the site is for:** families in Mysore, Bangalore, Coorg and Mandya sending home food, sweets, spices, medicines, idols and clothes to relatives abroad, and small sellers shipping goods overseas. They decide on trust: *will it arrive, will it arrive intact, will customs stop it, what does it cost.* Most arrive on a phone, often from WhatsApp or Instagram.

**Update 2026-12-14:** the owner asked for a premium black-and-gold look with less animation. The site is now dark throughout (black, ivory, gold; Bodoni Moda headlines); see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). The concept and the Cargo Orbit hero stay; the notes below on palettes describe the original options.

**Fixed by the logo:** navy `#102B46`, teal `#1BC2BB`, an extended italic wordmark, an "H" built from speed lines, a globe and a plane. Any concept must sit beside that logo.

---

## Concept A: Luxury Industrial and Cinematic ("The Packing Room")
- **Personality:** craftsman, meticulous, quiet authority.
- **Type:** Archivo Expanded (wdth 125) 800 italic for display, echoing the wordmark; Instrument Sans for text.
- **Palette:** navy, warm kraft paper `#F5F2EC`, tape brown `#8A6232`, teal only for live states.
- **Atmosphere:** macro footage of hands taping boxes, vacuum-sealing sweets, wrapping a brass idol; raking light, dust in the air.
- **Hero:** full-bleed slow film of a parcel being sealed; headline sits over the bottom edge.
- **Motion:** slow (600–900 ms), heavy easing, scroll-scrubbed film.
- **Navigation:** minimal bar, fullscreen menu.
- **Risk:** depends entirely on a film shoot; heavy on mobile data.

## Concept B: Futuristic Global Trade and Interactive 3D ("Mission Control")
- **Personality:** fast, technical, borderless.
- **Type:** Mona Sans Wide; IBM Plex Mono for data.
- **Palette:** deep navy night, teal glow, white route lines.
- **Atmosphere:** a dark WebGL Earth, glowing arcs, live-looking dashboards.
- **Hero:** 3D Earth rotating to India; arcs fly to destinations.
- **Motion:** fast, springy, continuous.
- **Navigation:** HUD-style overlay.
- **Risk:** the most generic look in logistics; heavy GPU and data cost on budget phones; implies tracking technology the business may not have.

## Concept C: Premium Editorial and Minimalist Corporate ("The Ledger")
- **Personality:** clear, trustworthy, plain-spoken.
- **Type:** Archivo (normal width) for display, Newsreader italic for editorial asides, Instrument Sans for text.
- **Palette:** paper white, navy ink, hairline rules, teal as the only accent.
- **Atmosphere:** catalogue-like; generous whitespace, numbered sections, honest small print.
- **Hero:** big typographic statement and a quote form visible immediately.
- **Motion:** restrained: line reveals, sticky sections.
- **Navigation:** classic top bar, always visible quote button.
- **Risk:** credible but forgettable; no signature moment.

---

## Recommendation: "Packed Here, Opened There" (C as the base, A's packing story, one moment of B)

- **Base, from C:** a light, editorial, fast site that reads like a well-made catalogue. Credibility first, and it works on cheap phones.
- **Signature, from A:** the **exploded parcel**. As you scroll, a box opens into its layers: contents → inner wrap → seal → outer carton → label. Each layer is a sentence about how goods are protected. This is our equivalent of P+Z's crate, and it answers the real fear: *will it arrive intact?*
- **Homepage hero, from B: "Cargo Orbit"** (owner's choice, 2026-12-13, from a space-story reference recording). A navy blueprint scene: the Earth inside a wireframe globe, cargo lanes looping out from **Mysore** like orbits, parcels and the logo's plane travelling on them, one callout at a time naming a real category and a confirmed destination. It's the only dark, 3D moment on the site; everything after it stays on black with gold accents (since 2026-12-14). Full spec in [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md). Global Presence keeps the lighter 2D route map.
- **Brand cue:** the logo's speed lines become the motion language: horizontal wipes and line-draws, used for reveals and page transitions.

**Brand personality in one line:** *careful hands in Mysore, delivered anywhere.* Warm, exact, never flashy.

**Avoid:** a decorative spinning Earth with nothing on it (ours carries lanes, cargo and real destinations), black-and-red space-HUD styling copied from the reference, invented "simulation" readouts, glowing gradients, glassmorphism dashboards, fake live-tracking counters, stock photos of container ships (they don't run ships), emoji, invented statistics.
