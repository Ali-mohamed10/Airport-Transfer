import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../config/firebase";
import useInView from "../hooks/useInView";

// Fallback images
import car1 from "../assets/imgs/Cars/download.webp";
import car2 from "../assets/imgs/Cars/download (1).webp";
import car3 from "../assets/imgs/Cars/download (2).webp";
import car4 from "../assets/imgs/Cars/download (3).webp";
import car5 from "../assets/imgs/Cars/download (4).webp";

const FALLBACK_VEHICLES = [
  { id: "fallback_1", name: "Mercedes E Class-NEW SHAPE", image: car1 },
  { id: "fallback_2", name: "Range Rover Sport", image: car2 },
  { id: "fallback_3", name: "BMW 218i-Premium", image: car3 },
  { id: "fallback_4", name: "Mercedes E Class", image: car4 },
  { id: "fallback_5", name: "Toyota Corolla", image: car5 },
];

const VEHICLES_CACHE_KEY = "vehiclesListCache";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Vehicles3DSlider = () => {
  // Helper to generate clean URL slug from vehicle name
  const toSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const [vehicles, setVehicles] = useState(() => {
    const cached = localStorage.getItem(VEHICLES_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  });
  const [loading, setLoading] = useState(vehicles.length === 0);
  const [isHovered, setIsHovered] = useState(false);
  const [sliderRef] = useInView({ threshold: 0.1 });
  const scrollContainerRef = React.useRef(null);
  const firstGroupRef = React.useRef(null);

  // Fetch Data from Firestore
  useEffect(() => {
    const q = query(
      collection(db, "vehicleTypes"),
      orderBy("createdAt", "desc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setVehicles(data);
      setLoading(false);
      try {
        localStorage.setItem(VEHICLES_CACHE_KEY, JSON.stringify(data));
      } catch {
        // Silently ignore storage quota errors for large base64 images
      }
    });
    return () => unsubscribe();
  }, []);

  const displayVehicles =
    vehicles.length > 0 ? vehicles : loading ? FALLBACK_VEHICLES : [];

  useEffect(() => {
    let animationFrameId;

    const smoothScroll = () => {
      if (scrollContainerRef.current && firstGroupRef.current) {
        let { scrollLeft } = scrollContainerRef.current;
        const firstGroupWidth = firstGroupRef.current.offsetWidth;

        // Seamless infinite loop wrapping
        if (scrollLeft >= firstGroupWidth * 2) {
          scrollContainerRef.current.scrollLeft -= firstGroupWidth;
        } else if (scrollLeft <= 0) {
          scrollContainerRef.current.scrollLeft += firstGroupWidth;
        }

        // Continuous linear scroll
        if (!isHovered) {
          scrollContainerRef.current.scrollLeft += 1; // Adjust speed by changing this value
        }
      }
      animationFrameId = requestAnimationFrame(smoothScroll);
    };

    animationFrameId = requestAnimationFrame(smoothScroll);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isHovered, displayVehicles]);

  if (displayVehicles.length === 0) {
    return (
      <div className="text-center py-20 bg-background2 rounded-2xl mx-4 mb-20 border border-border1/20">
        <p className="text-foreground2 text-lg font-medium">
          No vehicles available
        </p>
      </div>
    );
  }
  const renderVehicleCard = (vehicle, groupId, index) => (
    <Link
      to={`/vehicle/${toSlug(vehicle.name)}`}
      key={`${groupId}-${vehicle.id}-${index}`}
      draggable="false"
    >
      <div className="block shrink-0 px-4 w-[380px] md:w-[450px] lg:w-[550px]">
        {/* Vehicle Card Container */}
        <div className="relative aspect-[16/10] flex flex-col items-center justify-center transition-all duration-500 group/card">
          {/* Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-1/2 bg-main/5 blur-[100px] rounded-full opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
          {/* Vehicle Image */}
          <div className="relative z-10 w-full h-full flex items-center justify-center py-6 px-0 md:p-10">
            <img
              src={vehicle.imageBase64 || vehicle.image}
              alt={vehicle.name}
              loading="lazy"
              className="w-full h-full object-contain drop-shadow-2xl transition-transform duration-700 group-hover/card:scale-110"
              draggable="false"
            />
          </div>
          {/* Name Overlay */}
          <div className="absolute -bottom-15 left-8 md:-bottom-12 md:left-12 z-20">
            <h3 className="md:text-xl font-semibold italic tracking-tighter text-foreground1 opacity-90 drop-shadow-sm">
              {vehicle.name}
            </h3>
            <div className="h-1 bg-main mt-2 rounded-full w-12 transition-all duration-500 group-hover/card:w-24" />
            <span
              className="inline-block mt-3 px-5 py-2 bg-main text-white text-xs md:text-sm font-bold rounded-full translate-y-2 transition-all duration-500 shadow-lg shadow-main/20 hover:bg-main/90 active:scale-95"
            >
              View Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  );

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -450, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 450, behavior: "smooth" });
    }
  };

  return (
    <div
      className="relative group w-full"
      ref={sliderRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Scroll Arrows (Hidden on Mobile) */}
      <button
        onClick={scrollLeft}
        className="flex absolute left-4 lg:left-10 top-1/2 -translate-y-1/2 z-30 text-sm md:text-base md:w-12 md:h-12 w-9 h-9 bg-main/80 backdrop-blur-md text-white rounded-full items-center justify-center shadow-lg hover:bg-main hover:text-white hover:scale-110 transition-all duration-300 border border-border1/30"
        aria-label="Scroll Left"
      >
        <FaChevronLeft size={20} />
      </button>

      <button
        onClick={scrollRight}
        className="flex absolute right-4 lg:right-10 top-1/2 -translate-y-1/2 z-30 text-sm md:text-base md:w-12 md:h-12 w-9 h-9 bg-main/80 backdrop-blur-md text-white rounded-full items-center justify-center shadow-lg hover:bg-main hover:text-white hover:scale-110 transition-all duration-300 border border-border1/30"
        aria-label="Scroll Right"
      >
        <FaChevronRight size={20} />
      </button>

      {/* Slider Container */}
      <div
        ref={scrollContainerRef}
        className="flex w-full overflow-x-auto mask-fade scrollbar-hide"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="flex pt-10 pb-24 md:pb-28 w-max">
          {/* Group 1 */}
          <div ref={firstGroupRef} className="flex">
            {displayVehicles.map((vehicle, index) =>
              renderVehicleCard(vehicle, "group1", index),
            )}
          </div>
          {/* Group 2 */}
          <div className="flex">
            {displayVehicles.map((vehicle, index) =>
              renderVehicleCard(vehicle, "group2", index),
            )}
          </div>
          {/* Group 3 */}
          <div className="flex">
            {displayVehicles.map((vehicle, index) =>
              renderVehicleCard(vehicle, "group3", index),
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Vehicles3DSlider;
