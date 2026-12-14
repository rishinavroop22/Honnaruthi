import { ADDRESS, EMAIL, LEGAL_NAME, NAME, PHONES, SINCE } from "@/lib/business";
import { SITE_URL } from "@/lib/site";

/** Structured business details for search engines (schema.org), from lib/business.ts only. */
export function BusinessJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: NAME,
    legalName: LEGAL_NAME,
    description:
      "International courier from Mysore: doorstep pickup and packing, customs paperwork handled, and delivery by air to 200+ countries.",
    foundingDate: String(SINCE),
    ...(SITE_URL ? { url: SITE_URL, image: `${SITE_URL}/og.jpg` } : {}),
    email: EMAIL,
    telephone: PHONES.map((p) => p.href.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      streetAddress: "#275/2 Diwans Road, opp. Marimallappa School, K.R. Mohalla",
      addressLocality: "Mysore",
      addressRegion: "Karnataka",
      postalCode: "570024",
      addressCountry: "IN",
    },
    hasMap: ADDRESS.maps,
    sameAs: [ADDRESS.maps],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "20:00",
    },
    knowsLanguage: ["en", "kn", "hi"],
    areaServed: ["Mysore", "Bangalore", "Coorg", "Mandya"],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
