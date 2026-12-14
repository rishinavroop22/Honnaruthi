# Design research

Inspected on 2026-12-13 with Playwright (Chromium, 1440×900 and 390×844). Libraries, fonts, video and canvas counts were read from the live page, not guessed. Screenshots are in `.playwright-mcp/ref-*.jpg` (git-ignored).

## The business, as far as we know it

| Fact | Source |
|---|---|
| Honnaruti International Courier & Cargo, Mysore | Logo, Instagram profile name |
| Started 2017 | Owner (chat) |
| Ships: medicines, branded and unbranded foods, sweets, snacks, spices and spice powders, dismantled furniture, brass idols, clothes, shoes and slippers, books, small electricals without batteries or magnets (mixers, irons), toys | Owner (chat) |
| "USA, UK, Canada, Gulf & 200+ countries" | Instagram bio, **unverified** |
| "Doorstep pickup: Mysore, Bangalore, Coorg, Mandya" | Instagram bio, **unverified** |
| "10,000+ happy customers" | Instagram bio, **unverified: do not publish until confirmed** |
| 11 Google reviews (10 × 5 stars, 1 × 4 stars) of the "International Courier and Cargo" listing; quoted in `lib/reviews.ts` | Owner (screenshots, 2026-12-14) |
| Phones 9379310120 and 9740989677 | The business's own reply to a Google review. Which takes WhatsApp: **to confirm** |
| Home pickup, packing materials brought along, an item list made at pickup, WhatsApp updates; UPS named once as a carrier; team members "Sunil" and "Prasanna"; "Honnaruti Enterprises, Diwans Road, Mysore" | Customer reviews only, **to confirm before stating as fact** |
| Brand colours navy `#102B46`, teal `#1BC2BB` / `#12A09C` | Sampled from the supplied logo files |

**This is an outbound international courier and cargo service, not a goods trader.** The site sells a service: pickup, careful packing, customs paperwork and delivery abroad. The brief's "Product Catalogue" becomes a catalogue of *what we can ship*; see [PAGE_ARCHITECTURE.md](PAGE_ARCHITECTURE.md). The Instagram account has one post, so there is no photo library to reuse.

## Website references (5)

### 1. P+Z Fine Art Logistics: https://www.pnzfas.com/
Awwwards Nominee, Oct 2026; CSS Design Awards 2026 Special Kudos (badge on the site).
- **Identity:** warm off-white paper, near-black type, one red for actions. Calm and expensive.
- **Type:** DM Sans for text; Instrument Serif italic for the second half of each headline ("You see the art. *We plan the way there.*").
- **Layout:** 12-column grid, large left headline, short paragraph and CTA in a right column, wide media below.
- **Hero:** two-line headline, "Request a quote" plus a quiet "See how we plan protection ↓" link, then a dark full-width film of a wooden crate.
- **Scroll:** about 9,600 px of page; numbered 01/02/03 bands under each feature.
- **Animation:** a canvas-rendered **exploded 3D crate** ("Eight cedar timbers. Seventy-two parts…") you can inspect, labelled honestly "A design study for review. It does not document a completed shipment." No GSAP, Three or Lenis globals: custom scripts.
- **Mobile:** no horizontal overflow, menu button, 44 px headline, the 3D canvas is kept.
- **Adapt:** *the exploded package as proof of care.* For Honnaruti: a parcel opening into its layers (vacuum-sealed sweets, bubble wrap around a brass idol, double box, customs label). The honest caption pattern fits our no-fabrication rule.

### 2. Stripe: https://stripe.com/
- **Identity:** white product pages broken by one deep indigo "global" band.
- **Type:** Söhne variable, h1 48 px at weight 300: light weight at large size reads as confidence.
- **Hero:** long-sentence h1 explaining exactly what they do.
- **Global band:** "The backbone of global commerce", four big stats where one is lit and the others dim in turn, then a canvas of radiating lines from a point on the globe.
- **Mobile:** 34 px h1, menu button, canvas kept, no overflow.
- **Adapt:** one dark navy band per page for "global" moments; stats that light up one at a time, but **only with verified numbers**; routes radiating from Mysore rather than a generic spinning Earth.

### 3. Apple AirPods Pro: https://www.apple.com/airpods-pro/
- **Identity:** product as hero, black and white, enormous whitespace.
- **Type:** SF Pro Display / Text (system font, not licensable; the lesson is the scale, not the face).
- **Scroll:** 29,000 px; **16 videos and 12 sticky elements** on desktop: sticky stages where copy changes while media scrubs.
- **Animation:** scroll-linked video, "Get the highlights" video carousel, reduced-motion CSS present.
- **Mobile:** **0 visible videos at 390 px**: video is replaced by stills on phones.
- **Adapt:** sticky storytelling for the 4-step service ("Pickup → Packing → Customs → Delivered") and the rule: *no autoplaying video on phones*.

### 4. New York Philharmonic, "New York's New Maestro": https://www.nyphil.org/discover/gustavo
GSAP Showcase, Site of the Day (ScrollTrigger, SplitText, ScrollTo, useGSAP; GSAP is bundled, not exposed as a global).
- **Identity:** black and signal yellow; poster energy.
- **Type:** "Control Compressed", huge condensed caps filling the width.
- **Hero:** a cut-out photo of the conductor breaking out of a black frame, over giant type.
- **Scroll:** 32,000 px; "His story" timeline with years (1981, 1986, 1994…) as section anchors; 14 videos.
- **Mobile:** 12 videos still visible at 390 px; no overflow.
- **Adapt:** the cut-out object breaking its frame (a packed parcel or a brass idol over the wordmark), and a year-anchored timeline for "Since 2017" on About.

### 5. Manuport Logistics: https://www.manuport-logistics.com/
Awwwards Honorable Mention, Apr 2019; site still live.
- **Identity:** navy and blue, real crew footage.
- **Type:** Exo for display, Schibsted Grotesk for text.
- **Hero:** full-bleed video inside a container with one large rounded corner; headline "Freight forwarding. Done different." sitting over the bottom edge.
- **Sections:** "How we Move", **"What we Move"** (commodities), transparent-flow tracking, culture, careers.
- **Mobile:** 64 px headline, 2 videos still play, menu button.
- **Adapt:** a "What we move" index is the right model for our category catalogue. The sound toggle on the hero video is unnecessary for us.

### 6. Owner's reference: space-debris story (screen recording, 32 s)
Source site not identified; seen only through the owner's recording (frames sampled every 2 s).
- **Look:** black, a fine technical grid with axis numbers, white wireframe armillary sphere, red orbit lines, tiny monospace HUD labels.
- **Sequence:** sphere and orbits draw in → Earth appears inside → terminal "analysis" readout → typed line on black → camera pulls back from the atmosphere edge to a half-lit Earth → one orbit plus a boxed satellite callout and a dated caption.
- **Adapt:** the whole structure becomes the "Cargo Orbit" hero (see ANIMATION_SYSTEM.md), in navy and teal, with cargo lanes instead of satellite orbits. The fake-data terminal readout is left out.

### Not used, and why
- **Logika (logika.gr)**, Awwwards HM 2024: connection timed out; not inspected, not described.
- **godly.website** now redirects to recent.design (general inspiration index), not used for specific findings.
- **Earthlight** (Codrops hub WebGL Earth): still on its loading screen after 26 s headless. Kept only as a technique pointer and a warning about Earth scenes' weight.
- **Framer Marketplace, landing.love:** not opened this round.

## What the research says to do

1. **Proof of care beats spectacle.** P+Z's best moment is explaining packing, not decoration. Our signature should be the parcel, not the planet.
2. **One dark "global" band, not a dark site.** Stripe and P+Z both keep the page light and use dark for one meaningful moment.
3. **Phones get stills.** Apple drops video on mobile; our customers are mostly on phones.
4. **Be honest in captions.** Label anything illustrative as illustrative.
