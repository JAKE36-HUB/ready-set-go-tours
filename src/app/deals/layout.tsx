import type { Metadata } from "next";

const DEALS_TITLE = "Kenya & Tanzania Safari Deals & Special Offers";
const DEALS_DESCRIPTION =
  "Safari deals and special offers on Kenya and Tanzania packages, group departures, Mount Kenya treks and beach holidays. Compare current offers and get a free quote.";

export const metadata: Metadata = {
  title: {
    absolute: DEALS_TITLE,
  },
  description: DEALS_DESCRIPTION,
  openGraph: {
    url: "https://www.readysetgosafaris.com/deals",
    title: DEALS_TITLE,
    description: DEALS_DESCRIPTION,
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Safari Deals & Special Offers - Ready Set Go Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEALS_TITLE,
    description: DEALS_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/deals",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
