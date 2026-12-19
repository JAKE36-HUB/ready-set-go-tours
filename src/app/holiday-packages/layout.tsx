import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Kenya & Tanzania Safari & Holiday Packages",
  },
  description:
    "Safari and holiday packages in Kenya and Tanzania: Masai Mara, Amboseli, Serengeti, Ngorongoro, Kilimanjaro treks, Zanzibar and beach stays. Free quote.",
  openGraph: {
    url: "https://www.readysetgosafaris.com/holiday-packages",
    title: "Kenya & Tanzania Safari & Holiday Packages | Ready Set Go Safaris",
    description: "Safari and holiday packages in Kenya and Tanzania: Masai Mara, Amboseli, Serengeti, Ngorongoro, Kilimanjaro treks, Zanzibar and beach stays. Free quote.",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Holiday Packages - Ready Set Go Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Safari & Holiday Packages | Ready Set Go Tours & Travel",
    description: "Safari and holiday packages in Kenya and Tanzania: Masai Mara, Amboseli, Serengeti, Ngorongoro, Kilimanjaro treks, Zanzibar and beach stays. Free quote.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/holiday-packages",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
