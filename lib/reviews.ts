/**
 * Real Google reviews of Honnaruti's "International Courier and Cargo" listing, from
 * screenshots the owner supplied on 2026-12-14. Quotes are word for word; "…" marks
 * where a long review was shortened. Nothing was reworded or corrected.
 * Names are shortened to first name and initial as published on Google.
 */
export type Review = {
  name: string;
  stars: 4 | 5;
  /** Where the parcel went, as the reviewer described it. */
  route: string;
  quote: string;
};

export const FEATURED: Review = {
  name: "pkrishma",
  stars: 5,
  route: "Mysuru → New Jersey, USA · 15 kg",
  quote:
    "They came home, to not only pick up the items but made a list of every item that was sent, packed every item in the most economical and safe manner! … Came prepared with boxes, packing material, tapes, etc. I didnt have to do a thing.",
};

export const REVIEWS: Review[] = [
  {
    name: "Afreen K.",
    stars: 5,
    route: "Mysore → London, UK · 47 kg",
    quote: "We sent 47kgs and nothing is damaged. The package is perfect. We really loved this . And I received in 3 days to London from Mysore",
  },
  {
    name: "Chandala N.",
    stars: 5,
    route: "India → USA",
    quote:
      "when our packages were held up in Customs in Bengaluru, they updated me every few hours on the status and reassured me that everything will be fine. Sure enough, Sunil provided all the information the customs asked for, and the packages reached us without any problem.",
  },
  {
    name: "Sarah L.",
    stars: 5,
    route: "Mysore → Graz, Austria",
    quote:
      "Their service is very hassle-free … The best thing about their service is they update regularly and that is so stress-free. I got my stuff shipped from Mysore to Graz, Austria. It took about 10 days with zero worry.",
  },
  {
    name: "Sreekanth G.",
    stars: 5,
    route: "Mysore → Michigan, USA",
    quote:
      "We used International Courier and Cargo to Ship Clay Dolls, Steel Kitchen Utensils and a few Clothes from Mysore to United States Michigan. … Box was taped and sealed very well and Labels were legible for both UPS and us",
  },
  {
    name: "Kusnoor K.",
    stars: 5,
    route: "→ Australia",
    quote:
      "Very good service. They shipped our parcel to Australia within a week with all goods in excellent condition and continuously provided us tracking status.",
  },
  {
    name: "Jeevan K.",
    stars: 5,
    route: "→ United Kingdom",
    quote:
      "All my items reached safely without any damage to UK in 4-5 working days. The staff are very helpful in nature, politeness and guide us how the process and what all items can be sent.",
  },
  {
    name: "Nithin S.",
    stars: 4,
    route: "→ Germany",
    quote:
      "From packaging to final delivery we are very satisfied. Regular follow-ups were done so that we are aware about the delivery status. It was delivered to Germany before the committed time.",
  },
  {
    name: "Anjana P.",
    stars: 5,
    route: "→ United Kingdom",
    quote:
      "I’ve been using International Courier and Cargo Services for several years now, for both local and international parcels, and I’ve always had a good experience. My latest parcel to the UK arrived in just 4 days, which was really impressive.",
  },
  {
    name: "Jyothi S.",
    stars: 5,
    route: "→ USA",
    quote:
      "I had recently sent decorative items and also food items. … They do home service also. I was so happy all our items reached safely to USA in 4 working days as they assured.",
  },
  {
    name: "Varun S.",
    stars: 5,
    route: "→ Isle of Wight, UK",
    quote:
      "Parcel was picked up on time from my residence and packed well … Without thinking twice one can send their parcels to anywhere in the world… Appreciable service..",
  },
];

/** Countries named in these reviews (not a full destination list). */
export const REVIEWED_DESTINATIONS = ["United Kingdom", "USA", "Australia", "Germany", "Austria"];

/** Find one review by its shortened name (for quoting on inner pages). */
export function review(name: string): Review {
  const r = [FEATURED, ...REVIEWS].find((x) => x.name === name);
  if (!r) throw new Error(`No review by ${name}`);
  return r;
}
