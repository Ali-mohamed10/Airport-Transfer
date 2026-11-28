import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { deleteHeroSection } from "../services/heroService";

// Static asset imports (Defaults)
import luxurySprinter from "../assets/imgs/hero/Luxury-Mercedes-Sprinter.webp";
import frameDecoration from "../assets/imgs/hero/Frame.webp";
import vector1 from "../assets/imgs/hero/Vector-1.svg";

// Components
import TripBookingForm from "../components/Booking/TripBookingForm";
import { lazy, Suspense } from "react";

const AdminControls = lazy(() => import("../components/admin/AdminControls"));
const HeroEditModal = lazy(() => import("../components/admin/HeroEditModal"));

import { useFirestore } from "../context/FirestoreContext";

const Hero = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { heroData } = useFirestore();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Defaults fallback
  const defaultImages = [luxurySprinter];
  const activeImages =
    heroData?.images?.length > 0 ? heroData.images : defaultImages;
  const safeIndex = currentIndex >= activeImages.length ? 0 : currentIndex;

  // Robust slideshow
  useEffect(() => {
    const len = activeImages?.length || 0;
    if (len <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % len);
    }, 3000);

    return () => clearInterval(timer);
  }, [activeImages.length]);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the Hero Section?")) {
      try {
        await deleteHeroSection();
      } catch {
        alert("Failed to delete section");
      }
    }
  };

  // No skeleton gate — render immediately with hardcoded defaults.
  // When Firestore data arrives, it seamlessly replaces the defaults.

  // If admin explicitly deactivated the hero, hide it (but only after data loaded)
  if (heroData?.isActive === false && !isAdmin && !isEditor) return null;

  return (
    <section
      id="home"
      className="relative min-h-[800px] flex flex-col justify-center bg-background1 overflow-hidden pt-20 lg:pt-0"
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <AdminControls
            onEdit={() => setIsEditModalOpen(true)}
            onDelete={handleDelete}
          />
        </Suspense>
      )}

      {/* Background Decoration */}
      <div className="absolute right-[-10%] top-[-5%] w-[60%] pointer-events-none select-none z-0">
        <img
          src={frameDecoration}
          alt=""
          role="presentation"
          className="w-full h-auto"
          loading="lazy"
        />
      </div>

      <div className="container mx-auto px-6 grid md:grid-cols-2 items-center gap-x-12 relative z-10">
        {/* Left Side: Text Content */}
        <div className="max-w-[500px] animate-in fade-in slide-in-from-left-5 duration-1000">
          <h1 className="text-4xl md:text-5xl font-semibold text-foreground1 leading-tight mb-10">
            {heroData?.title || "EGYPT AIRPORT"}{" "}
            <span className="text-main relative whitespace-nowrap">
              {heroData?.subtitle || "TRANSFERS"}
              <img
                src={vector1}
                alt="Marced"
                role="presentation"
                className="absolute -bottom-7 md:-bottom-9 left-0 w-full h-auto"
                loading="lazy"
              />
            </span>
          </h1>
          <p className="text-lg text-foreground2 mb-10 leading-relaxed whitespace-pre-wrap">
            {heroData?.description ||
              "Whether you’re traveling for business or leisure, we guarantee punctuality, privacy, and unmatched comfort—because you deserve nothing less than excellence.\nWE KNOW HOW TO TAKE CARE OF YOU"}
          </p>
        </div>

        {/* Right Side: Car Image Slideshow */}
        <div className="relative flex justify-center items-center overflow-visible min-h-[300px] md:min-h-[400px]">
          {activeImages.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Luxury airport transfer vehicle in Egypt - option ${idx + 1}`}
              className={`absolute w-full drop-shadow-2xl object-contain max-h-[450px] transition-all duration-1000 ease-in-out ${
                idx === safeIndex
                  ? "opacity-100 scale-100 translate-x-0"
                  : "opacity-0 scale-90 translate-x-10 pointer-events-none"
              }`}
              loading={idx === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
      </div>
      <TripBookingForm />

      {/* Admin Edit Modal */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <HeroEditModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            initialData={
              heroData || {
                title: "Find, book and rent a car",
                subtitle: "Easily",
                description:
                  "Get a car wherever and whenever you need it with your IOS and Android device.",
                images: defaultImages,
              }
            }
            onUpdate={() => {}} // Snapshot takes care of it
          />
        </Suspense>
      )}
    </section>
  );
};

export default Hero;
