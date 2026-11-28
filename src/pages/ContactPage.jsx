import { lazy, Suspense } from "react";
import SEO from "../components/seo/SEO";
import Contact from "../sections/Contact";

const FAQ = lazy(() => import("../sections/FAQ"));

const SectionFallback = () => (
  <div className="py-20 flex justify-center">
    <div className="w-8 h-8 border-4 border-main border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Home", url: "https://egyptairporttransfers.com" },
    { name: "Contact Us", url: "https://egyptairporttransfers.com/contact" }
  ];

  return (
    <>
      <SEO 
        title="Contact Us | Egypt Airport Transfers"
        description="Get in touch with Egypt Airport Transfers. We offer 24/7 customer support to help you with your bookings and answer any questions."
        keywords="contact us, egypt airport transfers contact, customer service, support"
        breadcrumbs={breadcrumbs}
      />
      
      {/* Page Header */}
      <section className="py-10 bg-background1 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground1 mb-4">
          Contact Us
        </h1>
        <p className="text-foreground2 text-lg max-w-2xl mx-auto px-4">
          Have a question or need assistance? Our team is available 24/7 to provide you with the support you need.
        </p>
      </section>

      {/* The existing Contact section component */}
      <Contact />

      {/* FAQ section is helpful on contact page */}
      <Suspense fallback={<SectionFallback />}>
        <FAQ />
      </Suspense>
    </>
  );
}
