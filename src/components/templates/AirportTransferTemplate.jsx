import { lazy, Suspense } from "react";
import SEO from "../seo/SEO";
import TripBookingForm from "../Booking/TripBookingForm";
import SectionFallback from "../common/SectionFallback";

const WhyChooseUs = lazy(() => import("../../sections/WhyChooseUs"));
const VehiclesSection = lazy(() => import("../../sections/VehiclesSection"));
const Testimonials = lazy(() => import("../../sections/Testimonials"));
const FAQ = lazy(() => import("../../sections/FAQ"));
const Contact = lazy(() => import("../../sections/Contact"));

/**
 * Reusable template for SEO-optimized Egyptian airport transfer landing pages.
 */
export default function AirportTransferTemplate({ airport }) {
  const {
    seo,
    faqItems,
    breadcrumbs,
    heroTitleHighlight,
    heroDescription,
    image,
    imageAlt,
    sectionTitlePrefix,
    sectionTitleHighlight,
    paragraphs,
  } = airport;

  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        faqItems={faqItems}
        breadcrumbs={breadcrumbs}
      />

      {/* Hero Section */}
      <section className="relative py-10 bg-background1 overflow-hidden min-h-[600px] flex flex-col justify-center">
        <div className="container mx-auto px-6 relative z-10 text-center mb-12">
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-1000">
            <h1 className="text-4xl md:text-5xl font-semibold text-foreground1 mb-6 leading-tight">
              Premium <span className="text-main">{heroTitleHighlight}</span>{" "}
              Transfers
            </h1>
            <p className="text-lg md:text-xl text-foreground2 max-w-3xl mx-auto mb-8 leading-relaxed">
              {heroDescription}
            </p>
          </div>
        </div>

        <div className="relative z-20 animate-in fade-in duration-1000 delay-200">
          <TripBookingForm />
        </div>
      </section>

      {/* SEO Content Section */}
      <section className="py-20 bg-background2 overflow-hidden">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative animate-in fade-in slide-in-from-left-5 duration-1000">
              <div className="absolute inset-0 bg-main rounded-2xl transform translate-x-4 translate-y-4 opacity-20" />
              <img
                src={image}
                alt={imageAlt}
                className="relative rounded-2xl shadow-xl w-full object-cover h-[350px] lg:h-[450px] border border-border1/30"
                loading="lazy"
              />
            </div>

            <div className="animate-in fade-in slide-in-from-right-5 duration-1000">
              <h2 className="text-3xl lg:text-4xl font-semibold text-foreground1 mb-6 leading-tight">
                {sectionTitlePrefix}
                <br />
                Hassle-Free{" "}
                <span className="text-main">{sectionTitleHighlight}</span>
              </h2>
              <div className="text-foreground2 space-y-5 text-lg leading-relaxed">
                {paragraphs.map((text, idx) => (
                  <p key={idx}>{text}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shared Below-the-Fold Sections */}
      <Suspense fallback={<SectionFallback />}>
        <WhyChooseUs />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <VehiclesSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <Testimonials />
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
