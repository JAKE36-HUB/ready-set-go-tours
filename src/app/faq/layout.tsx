import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/lib/constants";
import { PAYMENT_PLAN_FAQS } from "@/lib/payment-plans";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "FAQ | Safari Travel Guide",
  description:
    "Frequently asked questions about East African safaris. Visas, vaccinations, packing, best time to visit, accommodation and more from Kenya's trusted tour operator.",
  openGraph: {
    url: "https://www.readysetgosafaris.com/faq",
    title: "FAQ | Ready Set Go Tours & Travel",
    description:
      "Everything you need to know about planning your East African safari – from visas and vaccinations to packing and accommodation.",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Safari FAQ - Ready Set Go Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ | Ready Set Go Tours & Travel",
    description: "Everything you need to know about planning your East African safari – from visas and vaccinations to packing and accommodation.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/faq",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const faqs = [
    ...FAQ_ITEMS.map((item) => ({ q: item.question, a: item.answer })),
    ...PAYMENT_PLAN_FAQS.map((item) => ({ q: item.q, a: item.a })),
  ];

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", item: "/" },
        { name: "FAQ", item: "/faq" },
      ]} />
      <FaqJsonLd faqs={faqs} />
      {children}
    </>
  );
}
