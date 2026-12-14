// Data for the Cargo Orbit hero.
//
// The four countries are among the owner's confirmed most popular destinations (brief, 14 Dec 2026).
// The category on each lane is illustrative only. The cities only place each lane on the globe.

export type Lane = {
  id: string;
  /** Category from the owner's list of what they ship. */
  category: string;
  /** Country shown in the UI. */
  country: string;
  lat: number;
  lon: number;
  /** Lane height above the surface, in Earth radii. */
  radius: number;
  confirmed: boolean;
  /** IANA time zone of the lane's city, for the live local time. */
  tz: string;
};

export const ORIGIN = {
  name: "Mysore",
  lat: 12.2958,
  lon: 76.6394,
} as const;

export const LANES: Lane[] = [
  { id: "usa", category: "Sweets & snacks", country: "USA", lat: 40.71, lon: -74.0, radius: 1.42, confirmed: true, tz: "America/New_York" },
  { id: "uk", category: "Spices & spice powders", country: "United Kingdom", lat: 51.5, lon: -0.12, radius: 1.3, confirmed: true, tz: "Europe/London" },
  { id: "canada", category: "Brass idols", country: "Canada", lat: 43.65, lon: -79.38, radius: 1.56, confirmed: true, tz: "America/Toronto" },
  { id: "uae", category: "Clothes & footwear", country: "Dubai (UAE)", lat: 25.2, lon: 55.27, radius: 1.22, confirmed: true, tz: "Asia/Dubai" },
];

/**
 * The owner's eight most popular destinations (brief, 14 Dec 2026), in the same order as
 * POPULAR_DESTINATIONS in lib/business.ts. A representative city places each on the globe;
 * the hero lights them up at the end of its scroll.
 */
export const DESTINATIONS = [
  { country: "USA", lat: 40.71, lon: -74.0 },
  { country: "UK", lat: 51.5, lon: -0.12 },
  { country: "Germany", lat: 50.11, lon: 8.68 },
  { country: "Canada", lat: 43.65, lon: -79.38 },
  { country: "Australia", lat: -33.87, lon: 151.21 },
  { country: "Dubai (UAE)", lat: 25.2, lon: 55.27 },
  { country: "Netherlands", lat: 52.37, lon: 4.9 },
  { country: "Ireland", lat: 53.35, lon: -6.26 },
] as const;

/** Formats a coordinate pair the way the blueprint labels show it. */
export function formatCoords(lat: number, lon: number) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lon).toFixed(2)}°${ew}`;
}
