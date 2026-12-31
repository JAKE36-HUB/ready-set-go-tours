import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { Newsreader } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@vercel/analytics/react";
import { ConsentAnalytics } from "@/components/ConsentAnalytics";
import { Suspense } from "react";
import { ClientWidgets } from "@/components/ClientWidgets";
import { NavigationSpinner } from "@/components/layout/NavigationSpinner";
import { HolidaySnow } from "@/components/seasonal/HolidaySnow";
import { COMPANY } from "@/lib/constants";
import { PROFILE_CREDENTIALS } from "@/lib/trustCredentials";
import { jsonForScript } from "@/lib/security";

const NewsreaderFont = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#06101C" },
  ],
};

export const metadata: Metadata = {
  verification: {
    google: "Tu2nq2Pl9nDmApYtFt6GsuYhhzyzhlSWzFM3nNq3Lm0",
    ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION } }
      : {}),
  },
  title: {
    default: "Ready Set Go Safaris | Private Kenya & Tanzania Safaris",
    template: "%s | Ready Set Go Safaris",
  },
  description:
    "Private Kenya and Tanzania safaris designed around your dates, budget and travel style. Honeymoons, family trips and custom itineraries.",
  authors: [{ name: "Ready Set Go Safaris" }],
  creator: "Ready Set Go Safaris",
  publisher: "Ready Set Go Safaris",
  metadataBase: new URL("https://www.readysetgosafaris.com"),
  openGraph: {
    url: "https://www.readysetgosafaris.com/",
    type: "website",
    locale: "en_US",
    siteName: "Ready Set Go Safaris",
    title: "Ready Set Go Safaris | Private Kenya & Tanzania Safaris",
    description:
      "Private Kenya and Tanzania safaris designed around your dates, budget and travel style. Tell us what you want to experience — we'll design the trip around you.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Ready Set Go Safaris",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ready Set Go Safaris | Private Kenya & Tanzania Safaris",
    description:
      "Private Kenya and Tanzania safaris designed around your dates, budget and travel style.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${NewsreaderFont.variable} antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <Suspense fallback={null}>
          <NavigationSpinner />
        </Suspense>
        <script
          id="schema-org"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonForScript({
              "@context": "https://schema.org",
              "@type": "TravelAgency",
              "@id": "https://www.readysetgosafaris.com/#organization",
              name: COMPANY.name,
              alternateName: COMPANY.brandName,
              description: COMPANY.description,
              url: "https://www.readysetgosafaris.com",
              telephone: COMPANY.phone,
              email: COMPANY.email,
              logo: {
                "@type": "ImageObject",
                url: "https://www.readysetgosafaris.com/icon.png",
                width: 512,
                height: 512,
              },
              image: "https://www.readysetgosafaris.com/opengraph-image",
              priceRange: "$$$",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Nairobi",
                addressRegion: "Nairobi County",
                addressCountry: "KE",
              },
              areaServed: [
                { "@type": "Country", name: "Kenya" },
                { "@type": "Country", name: "Tanzania" },
              ],
              openingHoursSpecification: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ],
                opens: "08:00",
                closes: "18:00",
              },
              contactPoint: {
                "@type": "ContactPoint",
                telephone: COMPANY.phone,
                email: COMPANY.email,
                contactType: "customer service",
                availableLanguage: ["English", "Swahili"],
              },
              // The X/Twitter account in COMPANY.social no longer exists.
              // Include verified third-party operator profiles (but not the
              // Safarigo front page, which is not our own listing URL).
              sameAs: [
                ...Object.entries(COMPANY.social)
                  .filter(([network, href]) => network !== "twitter" && Boolean(href))
                  .map(([, href]) => href),
                ...PROFILE_CREDENTIALS.filter(
                  (profile) => profile.id !== "safarigo" && Boolean(profile.url)
                ).map((profile) => profile.url as string),
              ],
            }),
          }}
        />
        <script
          id="website-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonForScript({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": "https://www.readysetgosafaris.com/#website",
              url: "https://www.readysetgosafaris.com",
              name: COMPANY.brandName,
              publisher: { "@id": "https://www.readysetgosafaris.com/#organization" },
              inLanguage: "en",
            }),
          }}
        />
        <Analytics />
        {/* Google Ads / GA4 and Clarity are injected only after the visitor
            accepts cookies (see src/lib/consent.ts and CookieConsent). */}
        <ConsentAnalytics />
        <ThemeProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <HolidaySnow />
          <Header />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <ClientWidgets />
        </ThemeProvider>
      </body>
    </html>
  );
}
