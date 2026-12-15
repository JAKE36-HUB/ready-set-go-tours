import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { DestinationMarquee } from "@/components/home/DestinationMarquee";
import { FestiveBanner } from "@/components/seasonal/FestiveBanner";

const HeroSection = dynamic(() => import("@/components/home/HeroSection").then((m) => m.HeroSection));
const TripFinder = dynamic(() => import("@/components/home/TripFinder").then((m) => m.TripFinder));
const PackageOfTheDay = dynamic(() => import("@/components/home/PackageOfTheDay").then((m) => m.PackageOfTheDay));
const FeaturedSafaris = dynamic(() => import("@/components/home/FeaturedSafaris").then((m) => m.FeaturedSafaris));
const CustomSafari = dynamic(() => import("@/components/home/CustomSafari").then((m) => m.CustomSafari));
const PaymentPlansPromo = dynamic(() => import("@/components/home/PaymentPlansPromo").then((m) => m.PaymentPlansPromo));
const WhyChooseUs = dynamic(() => import("@/components/home/WhyChooseUs").then((m) => m.WhyChooseUs));
const VerifiedAndLicensed = dynamic(() => import("@/components/home/VerifiedAndLicensed").then((m) => m.VerifiedAndLicensed));
const HowItWorks = dynamic(() => import("@/components/home/HowItWorks").then((m) => m.HowItWorks));
const HoneymoonSection = dynamic(() => import("@/components/home/HoneymoonSection").then((m) => m.HoneymoonSection));
const TestimonialsCarousel = dynamic(() => import("@/components/home/TestimonialsCarousel").then((m) => m.TestimonialsCarousel));
const FeaturedDestinations = dynamic(() => import("@/components/home/FeaturedDestinations").then((m) => m.FeaturedDestinations));
const FinalCTA = dynamic(() => import("@/components/home/FinalCTA").then((m) => m.FinalCTA));
const StickyMobileCTA = dynamic(() => import("@/components/home/StickyMobileCTA").then((m) => m.StickyMobileCTA));

function LazySection({ children }: { children: ReactNode }) {
  return <div className="content-auto">{children}</div>;
}

export default function Home() {
  return (
    <>
      <HeroSection />
      <FestiveBanner />
      <DestinationMarquee />
      <TripFinder />
      <LazySection><PackageOfTheDay /></LazySection>
      <LazySection><FeaturedSafaris /></LazySection>
      <LazySection><CustomSafari /></LazySection>
      <LazySection><PaymentPlansPromo /></LazySection>
      <LazySection><WhyChooseUs /></LazySection>
      <LazySection><VerifiedAndLicensed /></LazySection>
      <LazySection><HowItWorks /></LazySection>
      <LazySection><HoneymoonSection /></LazySection>
      <LazySection><TestimonialsCarousel /></LazySection>
      <LazySection><FeaturedDestinations /></LazySection>
      <LazySection><FinalCTA /></LazySection>
      <StickyMobileCTA />
    </>
  );
}
