/**
 * The Journey: one parcel from the customer's door to the recipient's door.
 * The seven steps are the owner's own process (website brief, 14 Dec 2026).
 */
export type ChapterId = "quote" | "book" | "pickup" | "paperwork" | "air" | "tracked" | "delivered";

export type Chapter = {
  id: ChapterId;
  /** Short name for the progress rail. */
  label: string;
  title: string;
  body: string;
};

export const CHAPTERS: Chapter[] = [
  {
    id: "quote",
    label: "Get a quote",
    title: "Tell us what you're sending.",
    body: "Message us on WhatsApp, call, or walk in to our Mysore office for a free quote.",
  },
  {
    id: "book",
    label: "Book a pickup",
    title: "Pick a day that suits you.",
    body: "Choose a convenient date and time slot for pickup over the phone.",
  },
  {
    id: "pickup",
    label: "Pickup & packing",
    title: "Packed at your doorstep.",
    body: "Our team arrives in a goods vehicle and packs every item in bubble wrap and strong boxes, with extra care for anything fragile or perishable.",
  },
  {
    id: "paperwork",
    label: "Paperwork",
    title: "The paperwork, handled.",
    body: "We prepare all the customs documents. You only give us address proof, plus a few extra documents for medicines.",
  },
  {
    id: "air",
    label: "Shipped by air",
    title: "Across the world, by air.",
    body: "Your parcel flies out from Bangalore or Mumbai airport: Express in 4 to 5 working days, or Economy in 10 to 12.",
  },
  {
    id: "tracked",
    label: "Tracked",
    title: "Tracked all the way.",
    body: "You get a DHL, FedEx or UPS tracking number, and day-to-day updates from us on where your parcel is.",
  },
  {
    id: "delivered",
    label: "Delivered",
    title: "Opened at their door.",
    body: "The parcel arrives at your family's doorstep abroad, packed just the way you sent it.",
  },
];
