import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { BusinessJsonLd } from "@/components/business-json-ld";
import { ContactDock } from "@/components/contact-dock";
import { SITE_URL } from "@/lib/site";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

// Display face: a high-contrast Didone for the black-and-gold direction. The optical-size
// axis keeps hairlines intact at headline sizes.
const bodoni = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-text",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const DESCRIPTION =
  "International courier from Mysore since 2017: free doorstep pickup, bubble-wrap packing, customs paperwork handled, and delivery by air to 200+ countries.";

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: "Honnaruti International Courier · Mysore",
  description: DESCRIPTION,
  applicationName: "Honnaruti International Courier",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Honnaruti International Courier",
    title: "Honnaruti International Courier · Mysore",
    description: DESCRIPTION,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Honnaruti International Courier, Mysore since 2017" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0b0b0c", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${instrumentSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothScroll>{children}</SmoothScroll>
        <ContactDock />
        <BusinessJsonLd />
      </body>
    </html>
  );
}
