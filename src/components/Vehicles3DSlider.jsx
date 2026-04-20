import React, { useState, useEffect, useRef, useCallback } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../Firebase/firebase.config";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

const Vehicles3DSlider = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Drag/Swipe State
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  // Parallax Mouse State
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const autoPlayRef = useRef(null);
  const containerRef = useRef(null);

  // Fetch Data
  useEffect(() => {
    const q = query(collection(db, "vehicleTypes"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setVehicles(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Navigation Logic
  const nextSlide = useCallback(() => {
    if (vehicles.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % vehicles.length);
  }, [vehicles.length]);

  const prevSlide = useCallback(() => {
    if (vehicles.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + vehicles.length) % vehicles.length);
  }, [vehicles.length]);

  // Auto Play
  useEffect(() => {
    if (!isPaused && vehicles.length > 1 && !isDragging) {
      autoPlayRef.current = setInterval(nextSlide, 4000);
    }
    return () => clearInterval(autoPlayRef.current);
  }, [isPaused, isDragging, nextSlide, vehicles.length]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Handle Drag / Swipe
  const handleDragStart = (e) => {
    setIsDragging(true);
    setIsPaused(true);
    setDragStartX(e.type.includes("touch") ? e.touches[0].clientX : e.clientX);
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    const currentX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const offset = currentX - dragStartX;
    setDragOffset(offset);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    if (dragOffset > 50) prevSlide();
    else if (dragOffset < -50) nextSlide();
    
    setIsDragging(false);
    setDragOffset(0);
    setIsPaused(false);
  };

  // Parallax Mouse Move
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  // Helper to get relative distance for Infinite Loop behavior
  const getOffset = (index) => {
    const total = vehicles.length;
    if (total === 0) return 0;
    let offset = index - currentIndex;
    // Normalize offset for shortest path in a circle
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    return offset;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-12 h-12 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="text-center py-20 bg-background2 rounded-2xl mx-4 mb-20 border border-border1/20">
        <p className="text-foreground2 text-lg font-medium">No vehicles available</p>
      </div>
    );
  }

  return (
    <div 
      className="relative w-full h-[270px] md:h-[450px] bg-transparent overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setMousePos({ x: 0, y: 0 }); // Reset parallax
      }}
      onMouseMove={handleMouseMove}
      ref={containerRef}
    >
      {/* 3D Scene Container */}
      <div 
        className="absolute inset-0 flex items-center justify-center touch-none perspective-[1200px]"
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
      >
        {vehicles.map((vehicle, index) => {
          const offset = getOffset(index);
          const absOffset = Math.abs(offset);
          
          // Only render visible items to save performance
          if (absOffset > 2 && vehicles.length > 5) return null;

          const isActive = offset === 0;
          
          // 3D Transform calculations
          let translateX = offset * 110; 
          // add manual drag visual feedback
          if (isActive && isDragging) {
             translateX += (dragOffset * 0.5);
          }

          const translateZ = isActive ? 0 : -absOffset * 150;
          const rotateY = -offset * 25; // Turn towards center
          const scale = isActive ? 1 : Math.max(1 - (absOffset * 0.15), 0.6);
          
          // Parallax for active card
          let parallaxTransform = "";
          if (isActive && !isDragging) {
            parallaxTransform = `rotateY(${mousePos.x * 10}deg) rotateX(${-mousePos.y * 10}deg)`;
          }

          return (
            <div
              key={vehicle.id}
              className="absolute w-[75%] md:w-[450px] lg:w-[600px] aspect-[16/9] rounded-4xl origin-center shadow-md shadow-shadow"
              style={{
                transform: `
                  translateX(${translateX}%)
                  translateZ(${translateZ}px) 
                  rotateY(${rotateY}deg) 
                  scale(${scale})
                  ${parallaxTransform}
                `,
                zIndex: 50 - absOffset,
                opacity: absOffset > 1 ? 0.3 : isActive ? 1 : 0.7,
                transition: isDragging ? "none" : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease",
                willChange: "transform, opacity",
                pointerEvents: isActive ? "auto" : "none",
              }}
            >
              {/* Card Body */}
              <div 
                className="relative w-full h-full rounded-4xl overflow-hidden bg-background2 shadow-md shadow-shadow backdrop-blur-sm border border-border1/40"
                style={{
                  boxShadow: isActive ? "0 25px 50px -12px rgba(0, 0, 0, 0.5)" : "0 4px 6px -1px rgba(0,0,0,0.1)"
                }}
              >
                {/* Active Glow Effect */}
                {isActive && (
                  <div className="absolute inset-0 bg-main/10 animate-pulse pointer-events-none mix-blend-overlay z-0" />
                )}

                {/* Cinematic Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10 transition-opacity duration-500" />
                
                <img
                  src={vehicle.imageBase64 || vehicle.image}
                  alt={vehicle.name}
                  loading="lazy"
                  className="w-full h-full object-contain p-6 md:p-16 z-0"
                  style={{
                    transform: isActive && !isDragging ? `scale(${1 + Math.abs(mousePos.x) * 0.05})` : "scale(1)",
                    transition: "transform 0.3s ease-out"
                  }}
                  draggable="false"
                />

                {/* Text Content */}
                <div className="absolute bottom-2 left-6 md:bottom-6 md:left-12 z-20 text-white">
                  <h3 className="text-lg md:text-3xl lg:text-4xl font-black italic tracking-tighter drop-shadow-2xl opacity-95">
                    {vehicle.name}
                  </h3>
                  <div 
                    className="h-1 bg-main mt-2 rounded-full"
                    style={{
                      width: isActive ? "64px" : "0px",
                      transition: "width 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
                      transitionDelay: "0.2s"
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Display Navigation Buttons */}
      <button
        onClick={(e) => { e.stopPropagation(); prevSlide(); }}
        className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 z-50 p-4 rounded-full bg-black/30 backdrop-blur-xl border border-white/10 text-white hover:bg-main hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 hidden md:flex"
      >
        <HiChevronLeft size={28} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); nextSlide(); }}
        className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-50 p-4 rounded-full bg-black/30 backdrop-blur-xl border border-white/10 text-white hover:bg-main hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 hidden md:flex"
      >
        <HiChevronRight size={28} />
      </button>

      {/* Modern Dot Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex gap-2">
        {vehicles.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              idx === currentIndex 
                ? "w-8 bg-main" 
                : "w-2 bg-foreground2/30 hover:bg-main/50"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Vehicles3DSlider;
