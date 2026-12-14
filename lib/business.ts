/**
 * Business facts the site may show. Source: "Honnaruti website brief: answers for the
 * developer" (owner, 14 Dec 2026), unless a line says otherwise. Firm rule from the brief:
 * no prices, rate cards or "starting from" figures anywhere on the site.
 */

export const NAME = "Honnaruti International Courier";
export const LEGAL_NAME = "Honnaruti Enterprises";
export const SINCE = 2017;

export const ADDRESS = {
  lines: [
    "#275/2 Diwans Road",
    "Opp. Marimallappa School",
    "K.R. Mohalla, Mysore-24",
    "Karnataka",
  ],
  oneLine:
    "#275/2 Diwans Road, opp. Marimallappa School, K.R. Mohalla, Mysore-24, Karnataka",
  /** The Google listing (owner, 14 Dec 2026). */
  maps: "https://maps.app.goo.gl/Rr4Mxi9V3hri7UCD8",
};

export const EMAIL = "honnarutiinternationalcourier@gmail.com";
export const GST = "29BMEPP8579C1ZI";
export const HOURS = {
  open: "Monday to Saturday, 9:00 AM to 8:00 PM",
  closed: "Closed Sunday",
};
export const LANGUAGES = "We speak English, Kannada and Hindi.";

export type Phone = { display: string; href: string; wa: string };
const phone = (digits: string): Phone => ({
  display: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
  href: `tel:+91${digits}`,
  wa: `https://wa.me/91${digits}`,
});

/** Every number takes calls and WhatsApp Business. */
export const PEOPLE = [
  { name: "Prasanna C.R.", phones: [phone("9379310120"), phone("9740989677")] },
  { name: "Sunil Kumar T.", phones: [phone("9980016342")] },
];
export const PHONES: Phone[] = PEOPLE.flatMap((p) => p.phones);

/** The quote number: Sunil Kumar T. (owner, 14 Dec 2026). */
export const WHATSAPP_NUMBER = "919980016342";
export const WHATSAPP_DEFAULT =
  "Hello Honnaruti, I'd like a free quote for sending a parcel abroad.";
export function whatsappLink(message = WHATSAPP_DEFAULT) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
export const QUOTE_CTA = "Get a free quote on WhatsApp";

export const PROOF = [
  { value: "10,000+", label: "parcels delivered" },
  { value: "4,000+", label: "happy customers" },
];
export const PROOF_SINCE = `Serving customers since ${SINCE}`;

export const COUNTRIES = "200+";
/** Feature these on the home page, in this order. */
export const POPULAR_DESTINATIONS = [
  "USA",
  "UK",
  "Germany",
  "Canada",
  "Australia",
  "Dubai (UAE)",
  "Netherlands",
  "Ireland",
];
export const OTHER_REGIONS = [
  "Mexico",
  "France",
  "the rest of Europe",
  "New Zealand",
  "the Middle East",
];

export const PICKUP = [
  { city: "Mysore city", terms: "Free" },
  { city: "Bangalore", terms: "Available, charges apply" },
  { city: "Coorg / Madikeri", terms: "Available, charges apply" },
  { city: "Mandya", terms: "Available, charges apply" },
];
export const PICKUP_LINE =
  "Free doorstep pickup across Mysore. Pickup also available from Bangalore, Coorg and Mandya.";

export const SERVICES = [
  { name: "Express", transit: "4 to 5 working days" },
  { name: "Economy", transit: "10 to 12 working days" },
];
export const AIRPORTS = "Bangalore or Mumbai airport";

export const INCLUDED = [
  "Doorstep pickup and packing",
  "All customs paperwork handled by our team",
  "Carrier tracking number plus day-to-day status updates",
  "Shipment insurance, on request",
];

export const CARRIERS = [
  { name: "DHL", track: "https://www.dhl.com/in-en/home/tracking.html" },
  { name: "FedEx", track: "https://www.fedex.com/en-in/tracking.html" },
  { name: "UPS", track: "https://www.ups.com/track?loc=en_IN" },
];

export const PACKING =
  "Every item is wrapped in bubble wrap and packed in strong boxes, with extra care for fragile and perishable goods so nothing breaks or spoils in transit. Packing is done at your doorstep at the time of pickup.";

/**
 * Not allowed. The brief's list (confirmed complete) plus magnets, which the owner named
 * earlier for small electricals ("without batteries or magnets").
 */
export const NOT_ALLOWED = [
  "Flammable items",
  "Batteries",
  "Gold",
  "Currency",
  "Shells",
  "Magnets",
];

export const DOCUMENTS = [
  { what: "All shipments", need: "Address proof." },
  {
    what: "Medicines",
    need: "Prescription, doctor’s letter, medical store bill, visa and passport. Medicines can only be sent within a set quantity limit.",
  },
];

export type Group = "Food" | "Medicines" | "Clothing" | "Household" | "Books";
export const GROUPS: Group[] = [
  "Food",
  "Medicines",
  "Clothing",
  "Household",
  "Books",
];

/**
 * What the owner said they ship (DESIGN_RESEARCH.md and the brief). Notes only where the
 * owner said more. `words` only help search find a category; they are not a list of approved items.
 */
export const CATEGORIES: {
  name: string;
  group: Group;
  note?: string;
  words: string;
}[] = [
  {
    name: "Medicines",
    group: "Medicines",
    note: "With prescription and documents",
    words: "tablets medicine prescription",
  },
  {
    name: "Foods",
    group: "Food",
    note: "Branded and unbranded",
    words: "groceries packaged food pickle",
  },
  { name: "Sweets", group: "Food", words: "mithai sweet box" },
  { name: "Snacks", group: "Food", words: "namkeen chips mixture" },
  {
    name: "Spices",
    group: "Food",
    note: "And spice powders",
    words: "masala powder turmeric chilli",
  },
  { name: "Brass idols", group: "Household", words: "idol pooja brass statue" },
  { name: "Clothes", group: "Clothing", words: "saree dress kurta clothing" },
  {
    name: "Shoes & slippers",
    group: "Clothing",
    words: "footwear sandals chappal",
  },
  { name: "Books", group: "Books", words: "textbooks novels" },
  {
    name: "Utensils",
    group: "Household",
    words: "vessels pots pans steel kitchen cookware",
  },
  {
    name: "Small electricals",
    group: "Household",
    note: "Mixers, irons · no batteries or magnets",
    words: "mixer grinder iron appliance",
  },
  { name: "Toys", group: "Household", words: "dolls games" },
  {
    name: "Furniture",
    group: "Household",
    note: "Dismantled",
    words: "table chair shelf",
  },
  { name: "Samples", group: "Household", words: "product samples business" },
  {
    name: "Home shifting",
    group: "Household",
    note: "Moving abroad",
    words: "relocation move household goods luggage",
  },
];
