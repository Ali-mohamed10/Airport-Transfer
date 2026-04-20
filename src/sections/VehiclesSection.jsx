import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Vehicles3DSlider from "../components/Vehicles3DSlider";
import { useAuth } from "../context/AuthContext";
import AdminControls from "../components/admin/AdminControls";
import VehiclesSectionEditModal from "../components/admin/VehiclesSectionEditModal";
import { getVehiclesSectionData, deleteVehiclesSection } from "../services/vehiclesSectionService";

const CACHE_KEY = "vehiclesSectionDataCache";

const VehiclesSection = () => {
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Section Meta Data (Heading, Badge, etc.)
  const [sectionData, setSectionData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  const [sectionLoading, setSectionLoading] = useState(!sectionData);

  const fetchSectionData = async () => {
    try {
      const data = await getVehiclesSectionData();
      if (data) {
        setSectionData(data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (err) {
      console.error("Error loading vehicles section data:", err);
    } finally {
      setSectionLoading(false);
    }
  };

  useEffect(() => {
    fetchSectionData();
  }, []);

  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Vehicles Section?")) {
      try {
        await deleteVehiclesSection();
        fetchSectionData();
      } catch (err) {
        alert("Failed to hide section");
      }
    }
  };

  if (!sectionLoading && sectionData?.isActive === false && !isAdmin) return null;

  return (
    <section className="relative py-20 bg-background1 border-t border-border1/20 overflow-hidden" id="vehicles">
      {/* Admin Controls */}
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDeleteSection}
        />
      )}

      <div className="container mx-auto px-4 max-w-7xl mb-12">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center"
          >
            <span className="inline-block px-4 py-1.5 mb-3 text-[10px] font-black tracking-[0.3em] text-main uppercase bg-main/10 rounded-full">
              {sectionData?.badgeText || "Engineered for Excellence"}
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-foreground1 mb-6">
              {sectionData?.heading || "Meet Our Fleet"}
            </h2>
            <div className="w-24 h-1.5 bg-main rounded-full"></div>
          </motion.div>
        </div>
      </div>

      {/* 3D Immersive Experience Slider */}
      <div className="w-full mx-auto group">
        <Vehicles3DSlider />
      </div>

      {/* Background Decor */}
      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-linear-to-r from-transparent via-border1 to-transparent opacity-30 -translate-y-1/2 z-0" />

      {/* Admin Edit Modal */}
      <VehiclesSectionEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={fetchSectionData}
      />
    </section>
  );
};

export default VehiclesSection;
