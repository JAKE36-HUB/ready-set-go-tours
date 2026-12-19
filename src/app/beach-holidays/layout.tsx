import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: {
    absolute: "Kenya & Tanzania Beach Holidays: Diani, Zanzibar & Lamu",
  },
  description:
    "Beach holiday packages in Kenya and Zanzibar: Diani Beach, Watamu, Lamu and Zanzibar resorts, with honeymoon add-ons and safari-and-beach combinations.",
  openGraph: {
    url: "https://www.readysetgosafaris.com/beach-holidays",
    title: "Beach Holidays | Ready Set Go Tours & Travel",
    description:
      "Discover turquoise waters, white-sand beaches, and world-class resorts along the East African coast.",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Beach Holidays & Coastal Getaways - Ready Set Go Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Beach Holidays | Ready Set Go Tours & Travel",
    description: "Discover turquoise waters, white-sand beaches, and world-class resorts along the East African coast.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/beach-holidays",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", item: "/" },
        { name: "Destinations", item: "/kenya-tours" },
        { name: "Beach Holidays", item: "/beach-holidays" },
      ]} />
      {children}
    </>
  );
}
