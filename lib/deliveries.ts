/**
 * Deliveries customers described in their Google reviews (lib/reviews.ts and the
 * screenshots behind it). Times are what each customer reported, not promises.
 */
export type Delivery = {
  place: string;
  country: string;
  region: "Americas" | "UK & Europe" | "Asia-Pacific";
  reported?: string;
  by: string;
  lat: number;
  lon: number;
};

export const DELIVERIES: Delivery[] = [
  {
    place: "London",
    country: "United Kingdom",
    region: "UK & Europe",
    reported: "3 days, 47 kg",
    by: "Afreen K.",
    lat: 51.5,
    lon: -0.13,
  },
  {
    place: "Isle of Wight",
    country: "United Kingdom",
    region: "UK & Europe",
    reported: "within 3 working days",
    by: "Varun S.",
    lat: 50.69,
    lon: -1.3,
  },
  {
    place: "United Kingdom",
    country: "United Kingdom",
    region: "UK & Europe",
    reported: "4 days",
    by: "Anjana P.",
    lat: 52.5,
    lon: -1.5,
  },
  {
    place: "United Kingdom",
    country: "United Kingdom",
    region: "UK & Europe",
    reported: "4–5 working days",
    by: "Jeevan K.",
    lat: 52.5,
    lon: -1.5,
  },
  {
    place: "Germany",
    country: "Germany",
    region: "UK & Europe",
    reported: "before the committed time",
    by: "Nithin S.",
    lat: 51.2,
    lon: 10.4,
  },
  {
    place: "Graz",
    country: "Austria",
    region: "UK & Europe",
    reported: "about 10 days",
    by: "Sarah L.",
    lat: 47.07,
    lon: 15.44,
  },
  {
    place: "New Jersey",
    country: "USA",
    region: "Americas",
    reported: "within 4 days, 15 kg",
    by: "pkrishma",
    lat: 40.06,
    lon: -74.4,
  },
  {
    place: "USA",
    country: "USA",
    region: "Americas",
    reported: "4 working days",
    by: "Jyothi S.",
    lat: 39,
    lon: -98,
  },
  {
    place: "Michigan",
    country: "USA",
    region: "Americas",
    by: "Sreekanth G.",
    lat: 43.3,
    lon: -84.5,
  },
  {
    place: "Australia",
    country: "Australia",
    region: "Asia-Pacific",
    reported: "within a week",
    by: "Kusnoor K.",
    lat: -25.3,
    lon: 133.8,
  },
];

export const MYSORE = { lat: 12.3, lon: 76.64 };
