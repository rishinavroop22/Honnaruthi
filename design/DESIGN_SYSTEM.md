# Design system

Tokens become CSS variables in `app/globals.css` (Tailwind v4 `@theme`) and shadcn's variables. Motion tokens live in [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md).

## Colour

**Black and gold (owner request, 2026-12-14).** This replaces the navy, paper and teal palette, which the owner felt did not look premium. The site is dark throughout.

| Token | Hex | Use | Contrast (measured) |
|---|---|---|---|
| `night` | `#0B0B0C` | Page background | — |
| `night-2` | `#141416` | Raised surfaces, 3D stages | — |
| `night-3` | `#1C1C1F` | Cards, hover surfaces | — |
| `ivory` | `#F3EEE4` | Text, headings | 17.0:1 on `night`, 14.7:1 on `night-3` |
| `gold` | `#C9A45C` | Accent: one italic phrase per heading, primary button, numerals, focus ring, globe lanes | 8.4:1 on `night`; `night` on `gold` 8.4:1 |
| `gold-light` | `#E2C98E` | Hover state of gold | 12.2:1 on `night` |
| `gold-deep` | `#8C6D2F` | Hairlines and shadows only; **never text** | 4.1:1 on `night` |
| `stone` | `#A39E93` | Secondary text, captions | 7.4:1 on `night` |
| `rule` | `ivory` at 10% | Hairlines, borders | — |
| `danger` / `success` | set during build, checked to 4.5:1 | Form states only | — |

Proportions: about 85% black surfaces, 12% ivory text, 3% gold. Gold is used flat, never as a gradient, shine or glow on text. The only soft gold is the atmosphere around the hero globe.

## Typography

All three are on Google Fonts (OFL) and available in `next/font/google` (checked in the installed Next.js font data). They replace Geist.

| Role | Font | Settings |
|---|---|---|
| Display | **Bodoni Moda** variable (since 2026-12-14; was Archivo) | `opsz` axis, `wght` 500; the gold phrase in italic 400. A high-contrast Didone for the black-and-gold direction |
| Text | **Instrument Sans** variable | 400 / 500 / 600 |
| Editorial aside | **Newsreader** italic | 400, for one phrase per section at most |
| Data (tracking IDs, weights, prices) | **IBM Plex Mono** | 400 / 500, tabular figures |

Fluid scale (`clamp`, 390 → 1440 px):

| Step | Size | Line height | Use |
|---|---|---|---|
| `display` | 48 → 128 px | 0.92 | Homepage hero only |
| `h1` | 40 → 88 px | 0.95 | Page heroes |
| `h2` | 30 → 56 px | 1.0 | Section titles |
| `h3` | 22 → 28 px | 1.15 | Cards, steps |
| `body-lg` | 18 → 20 px | 1.5 | Lead paragraphs |
| `body` | 16 → 17 px | 1.6 | Text, max 68ch |
| `small` | 14 px | 1.45 | Captions, legal |
| `label` | 13 px, 500, +4% tracking, sentence case | | Section numbers "01 / Pickup". Avoid all-caps tracked labels |

## Spacing and layout

- 4 px base. Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Section padding: 96 px desktop / 64 px mobile; the hero is excepted.
- Grid: 12 columns, 24 px gutter, 1360 px max content, 32 px side margins (20 px on mobile). 4 columns under 768 px.
- Text measure ≤ 68ch; forms ≤ 560 px wide.

## Breakpoints

`sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 (Tailwind defaults). Design mobile first at 390 px; verify at 375, 768, 1440.

## Components

- **Buttons:** primary = gold fill, night text, 2 px radius; secondary = ivory 25% 1 px outline, turning gold on hover; tertiary = gold text + arrow. Height 48 px (44 px minimum touch target). The magnetic effect is desktop only, on the primary CTA only.
- **WhatsApp button:** a fixed bottom-right pill on mobile, inline on desktop. Only once the number is confirmed.
- **Navigation:** 72 px top bar (logo, 5 links, "Get a quote"). It hides on scroll down and returns on scroll up. Under `lg`, a fullscreen menu with large Archivo links and contact details.
- **Cards:** `night-2` on `night`, 1 px ivory-10% border, 3 px radius, no drop shadows or glows. Depth comes from the 3D stage tilt, not from shadow.
- **Forms:** labels above fields, 48 px inputs, inline validation on blur, never placeholder-only labels.

## Iconography

Lucide only, 1.5 px stroke, 20/24 px. Custom SVGs only for the 12 shipping categories (one line-drawn icon each, same stroke) and the logo's speed lines.

## Journey footage (since 2026-12-14)

The owner asked for real video, not 3D, to tell the story. Each Journey step plays real footage (`components/journey/chapter-film.tsx`, sources in `lib/journey/footage.ts`):

- Silent clips, played one after another with a 0.7 s crossfade (packing then taping; loading the van then the van at the kerb), only while the step is on screen. The homepage cards play on hover.
- Graded to sit with black and gold: `saturate(0.78) contrast(1.06) brightness(0.84) sepia(0.12)`, a dark gradient at the foot, and a gold hairline frame.
- A pause/play button on every film (WCAG 2.2.2). Under reduced motion nothing starts by itself.
- **Placeholder:** the current clips are free Pexels stock (credits in `lib/journey/footage.ts`), labelled "Placeholder footage · Pexels" on the page. Replace them with the owner's own clips (see ASSET_REQUIREMENTS.md, Video).

## Photography

- Real Honnaruti packing, pickups and staff, shot in daylight. Warm and true to colour, no teal-and-orange grading.
- Products packed and unpacked on a black surface with warm, low side light, from a 45° top view.
- Stock only for destinations (city streets abroad, a family opening a parcel), never container ships or trucks the business doesn't run.
- Ratios: 4:5 (cards), 16:9 (bands), 1:1 (category tiles). Serve AVIF/WebP via `next/image`.

## Video

- Desktop: muted, looping, 6–12 s, ≤ 2.5 MB (H.264 + WebM), poster frame always set.
- Phones under `md`: poster still only, as Apple does. Never autoplay on mobile data.
- Never put text inside a video; overlay live text.

## Accessibility (non-negotiable)

- WCAG 2.2 AA: contrast as in the table above; `gold-deep` is never text.
- Keyboard: every interaction reachable; visible 2 px gold focus ring; skip link.
- `prefers-reduced-motion`: no scroll-jacking, no Lenis, no parallax; fades only.
- 3D, map and video always have a text equivalent next to them (a list of destinations, a numbered packing list).
- Forms: `autocomplete` attributes, errors announced with `aria-live`.
- Language: `lang="en"`. Kannada (`kn`) is a candidate second language; see the missing-information list.

## Update 2026-12-15: logo colours replace black and gold

The owner asked for the site in the logo's colours only. Tokens keep their roles; values changed:

| Token | Was | Now | Contrast |
|---|---|---|---|
| `night` (page) | #0b0b0c | #102b46 (logo navy) | |
| `night-2` (raised) | #141416 | #163657 | |
| `night-3` (cards, hover) | #1c1c1f | #1c4066 | |
| `ivory` (text) | #f3eee4 | #f5f8fb | 13.5:1 on night |
| `gold` → `teal` (accent) | #c9a45c | #22c3bb (logo teal) | 6.6:1 on night; navy on teal 6.6:1 |
| `gold-light` → `teal-light` | #e2c98e | #7ee3dc | 9.6:1 on night |
| `gold-deep` → `teal-deep` | #8c6d2f | #0f7f82 | hairlines only |
| `stone` (secondary text) | #a39e93 | #a9b8ca | 7.1:1 on night |
| `danger` | #e08a7a | #f29a8a | 5.8:1 on night-2 |

Earlier mentions of gold in this file now mean teal.
