import type { Metadata } from "next";

const HONEYMOON_TITLE = "Honeymoon Safari Packages: Kenya, Tanzania & Zanzibar";
const HONEYMOON_DESCRIPTION =
  "Handcrafted honeymoon safari packages in Kenya, Tanzania and Zanzibar: private game drives, luxury lodges, beach villas, romantic extras and spa stays.";

export const metadata: Metadata = {
  title: {
    absolute: HONEYMOON_TITLE,
  },
  description: HONEYMOON_DESCRIPTION,
  openGraph: {
    url: "https://www.readysetgosafaris.com/honeymoon-packages",
    title: HONEYMOON_TITLE,
    description: HONEYMOON_DESCRIPTION,
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Honeymoon Safari Packages - Ready Set Go Safaris",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HONEYMOON_TITLE,
    description: HONEYMOON_DESCRIPTION,
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/honeymoon-packages",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
