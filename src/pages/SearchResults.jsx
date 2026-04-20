import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import VehicleResultsSection from "../components/Booking/Results/VehicleResultsSection";
import Loader from "../components/Loader";
import { VscArrowLeft } from "react-icons/vsc";
import { BOOKING_STORAGE_KEY } from "../utils/sessionUtils";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const searchData = useMemo(() => {
    const stateData = location.state;
    if (!stateData) return null;

    try {
      const stored = sessionStorage.getItem(BOOKING_STORAGE_KEY);
      if (stored) {
        const { data } = JSON.parse(stored);
        // Prioritize restored booking data from sessionStorage
        return {
          ...stateData,
          bookingData: data
        };
      }
    } catch (err) {
      console.warn("Session merge failed in SearchResults:", err);
    }
    return stateData;
  }, [location.state]);

  useEffect(() => {
    // If someone tries to access results directly without search data, redirect to home
    if (!searchData || !searchData.distanceKm) {
      navigate("/");
    }
  }, [searchData, navigate]);

  if (!searchData) return <Loader />;

  return (
    <div className="min-h-screen bg-background2 py-10">
      <div className="container mx-auto px-4 mb-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-foreground1 font-semibold hover:text-main transition-colors mb-6"
        >
          <VscArrowLeft className="text-xl" />
          Back to Search
        </motion.button>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-black text-foreground1 mb-2"
        >
          Available Vehicles
        </motion.h1>
        <p className="text-foreground2 font-medium">
          Choose the best ride for your trip in Egypt
        </p>
      </div>

      <VehicleResultsSection
        distanceKm={searchData.distanceKm}
        durationText={searchData.durationText}
        tripData={searchData.bookingData}
      />
    </div>
  );
};

export default SearchResults;
