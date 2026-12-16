import type { Metadata } from "next";
import { TESTIMONIALS } from "@/lib/constants";
import { BreadcrumbJsonLd, ReviewsJsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Testimonials & Reviews",
  description:
    "Read authentic reviews from our satisfied travelers. Over 2,000 five-star reviews from guests who experienced our luxury safaris and tours across East Africa.",
  openGraph: {
    url: "https://www.readysetgosafaris.com/testimonials",
    title: "Testimonials | Ready Set Go Tours & Travel",
    description: "Authentic reviews from our satisfied safari travelers.",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Testimonials - Ready Set Go Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Testimonials | Ready Set Go Tours & Travel",
    description: "Authentic reviews from our satisfied safari travelers.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/testimonials",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", item: "/" },
        { name: "Testimonials", item: "/testimonials" },
      ]} />
      <ReviewsJsonLd
        testimonials={TESTIMONIALS.map((t) => ({
          name: t.name,
          text: t.text,
          rating: t.rating,
          location: t.location,
        }))}
      />
      {children}
    </>
  );
}
