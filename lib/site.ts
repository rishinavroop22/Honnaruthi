/**
 * The site's public address. No domain has been chosen yet, so set SITE_URL
 * (for example https://example.in) when it is deployed; until then link previews use
 * relative paths and the sitemap stays empty.
 */
export const SITE_URL = process.env.SITE_URL?.replace(/\/$/, "");

export const ROUTES = [
  "/",
  "/what-we-ship",
  "/journey",
  "/global",
  "/about",
  "/contact",
  "/services/send-abroad",
  "/packing-and-compliance",
  "/track",
  "/quote",
];
