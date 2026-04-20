import Hero from "../sections/Hero";
import About from "../sections/About";
import Offers from "../sections/Offers";
import VehiclesSection from "../sections/VehiclesSection";
import HowItWorks from "../sections/HowItWorks";
import WhyChooseUs from "../sections/WhyChooseUs";
import ReviewsSection from "../sections/ReviewsSection";
import Testimonials from "../sections/Testimonials";
// import DownloadApp from "../sections/DownloadApp";
import Contact from "../sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Offers />
      <About />
      <VehiclesSection />
      <HowItWorks />
      <WhyChooseUs />
      <ReviewsSection />
      <Testimonials />
      <Contact />
      {/* soon */}
      {/* <DownloadApp /> */}
    </>
  );
}
