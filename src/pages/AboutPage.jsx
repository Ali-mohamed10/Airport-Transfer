import { lazy, Suspense } from "react";
import SEO from "../components/seo/SEO";
import About from "../sections/About";

// Lazy-load sections to improve performance
const Testimonials = lazy(() => import("../sections/Testimonials"));
const FAQ = lazy(() => import("../sections/FAQ"));

const SectionFallback = () => (
  <div className="py-20 flex justify-center">
    <div className="w-8 h-8 border-4 border-main border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function AboutPage() {
  const breadcrumbs = [
    { name: "Home", url: "https://egyptairporttransfers.com" },
    { name: "About Us", url: "https://egyptairporttransfers.com/about" }
  ];

  return (
    <>
      <SEO 
        title="About Us | Egypt Airport Transfers"
        description="Learn about Egypt Airport Transfers. We are a professional luxury transportation service covering all governorates across Egypt with 24/7 availability."
        keywords="about us, egypt airport transfers company, private drivers egypt, luxury transfer"
        breadcrumbs={breadcrumbs}
      />
      
      {/* Page Header */}
      <section className="py-10 bg-background1 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground1 mb-4">
          About Us
        </h1>
        <p className="text-foreground2 text-lg max-w-2xl mx-auto px-4">
          Discover our story, our commitment to excellence, and why thousands of travelers choose us for their transportation needs in Egypt.
        </p>
      </section>

      {/* The existing About section component */}
      <About />

      {/* Additional sections suitable for an About page */}
      <Suspense fallback={<SectionFallback />}>
        <Testimonials />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <FAQ />
      </Suspense>
    </>
  );
}
