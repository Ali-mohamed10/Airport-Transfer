import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SEO from "../components/seo/SEO";
import VehicleResultsSection from "../components/Booking/Results/VehicleResultsSection";
import TripSummary from "../components/Booking/TripSummary";
import Loader from "../components/Loader";
import { VscArrowLeft, VscChevronDown } from "react-icons/vsc";
import { BOOKING_STORAGE_KEY } from "../utils/sessionUtils";
import { HiOutlineInformationCircle } from "react-icons/hi";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  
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
    <>
      <SEO 
        title="Available Vehicles | Airport Transfer Egypt"
        description="Compare available airport transfer vehicles with transparent pricing, luggage capacity, and instant booking."
      />
      <div className="min-h-screen bg-background2 py-10">
        <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-foreground1 font-semibold hover:text-main transition-colors mb-6 animate-in fade-in slide-in-from-left-5 duration-700"
          >
            <VscArrowLeft className="text-xl" />
            Back to Search
          </button>

          <h1
            className="text-3xl md:text-4xl font-black text-foreground1 mb-2 animate-in fade-in slide-in-from-bottom-5 duration-700"
          >
            Available Vehicles
          </h1>
          <p className="text-foreground2 font-medium">
            Choose the best ride for your trip in Egypt
          </p>
        </div>

        <div className="flex flex-col">
          {/* Collapsible Trip Summary */}
          <div className="w-full shrink-0 animate-in fade-in slide-in-from-top-5 duration-700">
            <div className="bg-background1 border border-border1 rounded-[2rem] overflow-hidden shadow-lg">
              <button 
                onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
                className="w-full flex items-center justify-between p-6 hover:bg-background2 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-main/10 rounded-xl flex items-center justify-center text-main group-hover:scale-110 transition-transform">
                    <HiOutlineInformationCircle className="text-2xl" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-black text-foreground1 leading-tight">View Trip Details</h3>
                    <p className="text-xs text-foreground2 font-medium">
                      {searchData.bookingData?.from?.address?.split(',')[0]} → {searchData.bookingData?.destination?.address?.split(',')[0]}
                    </p>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-full border border-border1 flex items-center justify-center transition-all duration-500 ${isSummaryExpanded ? 'bg-main border-main text-white rotate-180' : 'bg-background2 text-foreground1'}`}>
                  <VscChevronDown className="text-xl" />
                </div>
              </button>
              
              <div 
                className={`transition-all duration-500 ease-in-out overflow-hidden ${isSummaryExpanded ? 'max-h-[1200px] opacity-100 border-t border-border1/50' : 'max-h-0 opacity-0'}`}
              >
                <div className="p-2">
                   <TripSummary 
                    bookingData={searchData.bookingData} 
                    className="!border-none !shadow-none !static"
                    layout="grid"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <VehicleResultsSection
              distanceKm={searchData.distanceKm}
              durationText={searchData.durationText}
              tripData={searchData.bookingData}
            />
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default React.memo(SearchResults);
