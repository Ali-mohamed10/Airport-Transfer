import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { getHeroData, deleteHeroSection } from "../services/heroService";

// Static asset imports (Defaults)
import carImage from "../assets/imgs/hero/car.webp";
import standardMercedes from "../assets/imgs/hero/standard-mercedes.webp";
import luxurySprinter from "../assets/imgs/hero/Luxury-Mercedes-Sprinter.webp";
import frameDecoration from "../assets/imgs/hero/Frame.webp";
import vector1 from "../assets/imgs/hero/Vector-1.svg";

// Components
import TripBookingForm from "../components/Booking/TripBookingForm";
import AdminControls from "../components/admin/AdminControls";
import HeroEditModal from "../components/admin/HeroEditModal";
import HeroSkeleton from "../components/Skeletons/HeroSkeleton";

const CACHE_KEY = "heroDataCache";

const Hero = () => {
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // 1. Initialize from localStorage for instant display
  const [heroData, setHeroData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  
  // 2. Loading is false if we have cached data, true otherwise
  const [loading, setLoading] = useState(!heroData);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Defaults fallback (Internal logic, not rendered until data/cache ready)
  const defaultImages = [carImage, standardMercedes, luxurySprinter];
  const activeImages =
    heroData?.images?.length > 0 ? heroData.images : defaultImages;

  const fetchHeroData = async () => {
    try {
      const data = await getHeroData();
      if (data) {
        setHeroData(data);
        // 3. Cache the fresh data
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to load hero data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeroData();
  }, []);

  useEffect(() => {
    if (activeImages.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % activeImages.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [activeImages.length]);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the Hero Section?")) {
      try {
        await deleteHeroSection();
        fetchHeroData();
      } catch (error) {
        alert("Failed to delete section");
      }
    }
  };

  // 4. Conditional Rendering: Show skeleton if loading and no cache
  if (loading && !heroData) {
    return <HeroSkeleton />;
  }

  if (!loading && heroData?.isActive === false && !isAdmin) return null;

  return (
    <section
      id="home"
      className="relative min-h-[800px] flex flex-col justify-center bg-background1 overflow-hidden pt-20 lg:pt-0"
    >
      {/* Admin Controls */}
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      {/* Background Decoration */}
      <div className="absolute right-[-10%] top-[-5%] w-[60%] pointer-events-none select-none z-0">
        <img
          src={frameDecoration}
          alt="decoration"
          className="w-full h-auto"
          loading="lazy"
        />
      </div>

      <div className="container mx-auto px-6 grid md:grid-cols-2 items-center gap-x-12 relative z-10">
        {/* Left Side: Text Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-[500px]"
        >
          <h1 className="text-4xl lg:text-5xl xl:text-6xl font-semibold text-foreground1 leading-tight mb-10">
             {heroData?.title || "Find, book and rent a car"}{" "}
            <span className="text-main relative whitespace-nowrap">
              {heroData?.subtitle || "Easily"}
              <img
                src={vector1}
                alt="vector"
                className="absolute -bottom-7 md:-bottom-9 left-0 w-full h-auto"
                loading="lazy"
              />
            </span>
          </h1>
          <p className="text-lg text-foreground2 mb-10 leading-relaxed whitespace-pre-wrap">
            {heroData?.description || "Get a car wherever and whenever you need it with your IOS and Android device."}
          </p>

        </motion.div>

        {/* Right Side: Car Image Slideshow */}
        <div className="relative flex justify-center items-center overflow-visible min-h-[300px] md:min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentIndex}
              src={activeImages[currentIndex]}
              alt="Car"
              initial={{ opacity: 0, scale: 0.8, x: 50 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -50 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="w-full drop-shadow-2xl object-contain max-h-[450px]"
              loading="eager"
            />
          </AnimatePresence>
        </div>
      </div>
      <TripBookingForm />

      {/* Admin Edit Modal */}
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
        onUpdate={fetchHeroData}
      />
    </section>
  );
};

export default Hero;
