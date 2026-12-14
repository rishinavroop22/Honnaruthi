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
};

export const ORIGIN = {
  name: "Mysore",
  lat: 12.2958,
  lon: 76.6394,
} as const;

export const LANES: Lane[] = [
  { id: "usa", category: "Sweets & snacks", country: "USA", lat: 40.71, lon: -74.0, radius: 1.42, confirmed: true },
  { id: "uk", category: "Spices & spice powders", country: "United Kingdom", lat: 51.5, lon: -0.12, radius: 1.3, confirmed: true },
  { id: "canada", category: "Brass idols", country: "Canada", lat: 43.65, lon: -79.38, radius: 1.56, confirmed: true },
  { id: "uae", category: "Clothes & footwear", country: "Dubai (UAE)", lat: 25.2, lon: 55.27, radius: 1.22, confirmed: true },
];

/** Formats a coordinate pair the way the blueprint labels show it. */
export function formatCoords(lat: number, lon: number) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lon).toFixed(2)}°${ew}`;
}
