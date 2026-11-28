import { lazy, Suspense } from "react";
import SEO from "../components/seo/SEO";
import Hero from "../sections/Hero";
import Offers from "../sections/Offers";

// Lazy-load below-the-fold sections — only downloaded when user scrolls
const About = lazy(() => import("../sections/About"));
const VehiclesSection = lazy(() => import("../sections/VehiclesSection"));
const WhyChooseUs = lazy(() => import("../sections/WhyChooseUs"));
const Testimonials = lazy(() => import("../sections/Testimonials"));
const ReviewsSection = lazy(() => import("../sections/ReviewsSection"));
const FAQ = lazy(() => import("../sections/FAQ"));
const Contact = lazy(() => import("../sections/Contact"));

// Minimal fallback for lazy sections (no full-screen loader)
const SectionFallback = () => (
  <div className="py-20 flex justify-center">
    <div className="w-8 h-8 border-4 border-main border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function Home() {
  return (
    <>
      <SEO 
        title="Egypt Airport Transfers | Professional Pickup & Drop-off Service"
        description="Book reliable airport transfer in Egypt. Serving Cairo, Hurghada, Sharm El-Sheikh & all 27 governorates. 24/7 professional drivers, luxury fleet, fixed prices."
        keywords="egypt airport transfer, cairo airport taxi, hurghada airport transfer, sharm el sheikh transfer, egypt private car, airport pickup egypt"
        showLocalBusiness={true}
      />
      {/* Above the fold — eagerly loaded */}
      <Hero />
      <Offers />

      {/* Below the fold — lazy loaded */}
      <Suspense fallback={<SectionFallback />}>
        <About />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <VehiclesSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <WhyChooseUs />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Testimonials />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <ReviewsSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <FAQ />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Contact />
      </Suspense>
    </>
  );
}
