# Page architecture

Effect codes (E1–E17) are defined in [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md); type steps and components in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Copy in quotes is placeholder direction, not final copy. **[confirm]** marks content that needs the owner.

## Renamed from the brief, because Honnaruti is a courier, not a trader

| Brief | This site | Route |
|---|---|---|
| Product Catalogue | **What We Ship**: the categories we can send | `/what-we-ship` |
| Dynamic Product Details | **Category detail**: how we pack it, what's allowed, documents | `/what-we-ship/[category]` |
| Export Services | **Send Abroad** (outbound courier and cargo) | `/services/send-abroad` |
| Import Services | **Receive in India**: only if the business offers it **[confirm]**; otherwise drop the page | `/services/receive-in-india` |
| Quality and Certifications | **Packing & Compliance**: standards, prohibited items, customs; certifications only if real | `/packing-and-compliance` |

Categories (from the owner): medicines · branded foods · homemade/unbranded foods · sweets & snacks · spices & spice powders · dismantled furniture · brass idols · clothes · shoes & slippers · books · small electricals without battery or magnet (mixers, irons) · toys. (12 categories; the slugs are set in code.)

Global CTAs: **Get a quote** (primary, every page), **WhatsApp us** (mobile, once the number is confirmed), **Call**.

---

## 1. Homepage `/`
- **Objective:** in 5 seconds: *we ship your things from Mysore to your family abroad, carefully*. Then route to a quote.
- **Sections:**
  1. Hero, **Cargo Orbit** (navy, pinned 250 vh; spec in ANIMATION_SYSTEM.md): the Earth inside a blueprint wireframe, cargo lanes leaving Mysore, parcels orbiting, one category callout at a time. h1 "Packed in Mysore. Opened anywhere." Sub-line naming the pickup cities **[confirm]**. Quote CTA + "What can I send?" link. Under the canvas, a plain text list of the destinations shown.
  2. What we ship: a horizontal rail of 12 category tiles (E11).
  3. How we pack: the exploded parcel (E5; E13 fallback; E2 if footage exists). Numbered layers with one sentence each.
  4. From pickup to doorstep: a **4-slide Journey teaser** (Pickup → Pack → Fly → Delivered), using the same motion graphics as `/journey`, ending in "See the whole journey →".
  5. Since 2017: short trust paragraph and verified numbers only **[confirm]**; reviews only if real and attributed **[confirm]**.
  6. Quote strip: a 3-field quick quote (from city, destination, weight) → the full quote page.
- **Hero experience:** Cargo Orbit scroll story; E8 line reveal on h1; magnetic CTA (E9).
- **Hierarchy:** `display` h1 → `h2` per section → `h3` for steps and tiles.
- **Signature animations:** Cargo Orbit (hero) and the exploded parcel (section 3). One is about reach, the other about care.
- **Assets:** an Earth texture, the plane mesh from the vector logo, 12 category photos, parcel layer renders or a GLB, the confirmed destination list.
- **Mobile:** hero = lighter Cargo Orbit or a pre-rendered loop, depending on device testing; the rail is native swipe; the parcel becomes 5 stacked illustrated layers; a sticky WhatsApp button.
- **Primary CTA:** Get a quote.

## 1b. The Journey `/journey` ("How it works" in the navigation)
- **Objective:** show, step by step, exactly what happens to a parcel from the customer's door in Karnataka to the recipient's door abroad, so nothing about the process feels uncertain.
- **Layout:** one fullscreen slide story of 10 chapters: Book · Doorstep pickup · Check & weigh · Pack · Document & label · Load out · In the air · Customs · Unload & last mile · Delivered. The full spec is in ANIMATION_SYSTEM.md, "The Journey".
- **Hero:** chapter 1 is the hero: h1 "Follow your parcel." with the progress rail already visible.
- **Hierarchy:** one `h2` per chapter (≤ 6 words), one `body-lg` sentence, the chapter number as a `label` ("04 / Pack").
- **Interactive:** horizontal scroll with snap (desktop); tap/swipe stories (phones); clickable rail; keyboard arrows; per-chapter anchors; "Skip to quote".
- **Signature animation:** the parcel stays the same object on every slide (GSAP Flip) while each scene's motion graphic plays around it.
- **Assets:** 10 SVG scenes in the house illustration style (DESIGN_SYSTEM.md), built from one shared kit: van, plane, scale, carton, label, house, skyline.
- **Mobile:** Instagram-story format, story bars on top, final frames under reduced motion.
- **Primary CTA:** "Start my shipment" (quote) at the end, and "Skip to quote" throughout.
- **Linked from:** homepage teaser, Send Abroad (each process step links to its chapter), category pages (e.g. Medicines → `#document`).

## 2. About Us `/about`
- **Objective:** a human, local, trustworthy company.
- **Sections:** hero ("A Mysore courier since 2017"); founder/team story **[confirm]**; a year-anchored timeline 2017 → today (milestones **[confirm]**); the pickup area map (4 cities **[confirm]**); team photos; CTA.
- **Hero:** large h1 + one team photo, wipe reveal.
- **Interactive:** the timeline years as sticky anchors.
- **Signature animation:** the timeline line draws as you scroll (E12 variant).
- **Assets:** founder/team photos, office/packing-room photos, milestone facts.
- **Mobile:** vertical timeline, years as headers.
- **CTA:** Talk to us.

## 3. What We Ship `/what-we-ship`
- **Objective:** answer "can I send this?" fast.
- **Sections:** h1 + search; filter chips (Food · Fragile · Medicines · Household · Clothing · Documents & books); a 12-card grid (photo, name, one-line packing note, "Allowed to" badge **[confirm per destination]**); a "Not sure? Ask on WhatsApp" band; a "We can't ship" list (batteries, magnets… **[confirm full list]**).
- **Interactive:** search + filters (E16), URL-synced.
- **Signature animation:** layout morph on filter; card → detail morph (E1 shared element).
- **Assets:** 12 consistent category photos (packed + unpacked).
- **Mobile:** chips scroll horizontally; 2-column cards.
- **CTA:** Get a quote for this item.

## 4. Category detail `/what-we-ship/[category]`
- **Objective:** remove doubt about one category.
- **Sections:** hero (category photo, h1, the 3 most important facts); how we pack it (gallery E15, before/after); what's allowed and not (two columns) **[confirm]**; documents you'll need (e.g. a prescription for medicines **[confirm]**); destinations with restrictions **[confirm]**; FAQ (accordion); related categories; CTA.
- **Hero:** shared-element morph from the grid card.
- **Data model:** `slug, name, summary, packingSteps[], allowed[], notAllowed[], documents[], restrictedDestinations[], faq[], images[]`, stored as local content files (MDX or JSON) so the owner's answers drop in without code changes.
- **Mobile:** gallery swipe; allowed/not-allowed stack.
- **CTA:** Get a quote (category pre-filled).

## 5. Send Abroad `/services/send-abroad`
- **Objective:** explain the service and the options.
- **Sections:** hero; service options (courier vs cargo by weight **[confirm thresholds]**, express vs economy **[confirm]**); doorstep pickup area; the process as a short list, each step linking to its `/journey` chapter; packing promise → link to Packing & Compliance; pricing approach ("priced by weight and destination", no invented prices); FAQ; CTA.
- **Signature animation:** none of its own; it hands off to `/journey`.
- **Mobile:** steps as a vertical numbered list linking to the Journey chapters.
- **CTA:** Get a quote.

## 6. Receive in India `/services/receive-in-india` [confirm the service exists]
- Same template as Send Abroad. Hidden from navigation until confirmed.

## 7. Global Presence `/global`
- **Objective:** show where we ship, honestly.
- **Sections:** h1; the route map from Mysore (E4) with a region filter (Americas, UK & Europe, Gulf, Asia-Pacific…); a searchable, accessible country list with transit-time ranges **[confirm]**; carrier/partner network, if they can be named **[confirm]**; CTA.
- **Hero:** routes draw out from Mysore when the band enters view.
- **Mobile:** static map image + the searchable list first.
- **CTA:** Check my destination → quote.

## 8. Packing & Compliance `/packing-and-compliance`
- **Objective:** prove care and set expectations about customs.
- **Sections:** packing standards (materials, sealing, labelling); prohibited and restricted items; customs and documents (ID, invoices, prescriptions **[confirm]**); insurance/claims policy **[confirm]**; certifications and registrations **only if provided** (GST, IEC, carrier tie-ups **[confirm]**); CTA.
- **Signature animation:** none beyond reveals. A calm, readable page.
- **CTA:** Ask about your item.

## 9. Contact `/contact`
- **Objective:** reach a person fast.
- **Sections:** phone, WhatsApp, email, address, hours **[confirm all]**; an embedded map (static image + link, no heavy embed); a short message form; pickup cities.
- **Mobile:** tap-to-call and WhatsApp first.
- **CTA:** WhatsApp us.

## 10. Request a Quote `/quote`
- **Objective:** collect a complete, answerable request.
- **Steps (one per screen on mobile):** 1. from (pickup city/pincode) → 2. to (country, city) → 3. what (category multi-select, approximate weight, box count, dimensions optional) → 4. contact (name, phone/WhatsApp, email) → review & send.
- **Interactive:** progress bar, saved progress (local storage), inline validation (E17), a confirmation with the reply-time promise **[confirm]**.
- **Back end [decide]:** email, WhatsApp hand-off or a CRM. No storage of personal data in URLs.
- **CTA:** Send request.
