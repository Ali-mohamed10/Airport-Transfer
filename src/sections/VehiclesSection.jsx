import { useState } from "react";
import Vehicles3DSlider from "../components/Vehicles3DSlider";
import { useAuth } from "../context/AuthContext";
import AdminControls from "../components/admin/AdminControls";
import VehiclesSectionEditModal from "../components/admin/VehiclesSectionEditModal";
import {
  deleteVehiclesSection,
} from "../services/vehiclesSectionService";

import { useFirestore } from "../context/FirestoreContext";
import useInView from "../hooks/useInView";

const VehiclesSection = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { sectionsMeta } = useFirestore();
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });

  // Section Meta Data (Heading, Badge, etc.)
  const sectionData = sectionsMeta?.vehiclesSection;

  const handleDeleteSection = async () => {
    if (window.confirm("Are you sure you want to hide the Vehicles Section?")) {
      try {
        await deleteVehiclesSection();
      } catch {
        alert("Failed to hide section");
      }
    }
  };

  if (sectionData?.isActive === false && !isAdmin && !isEditor)
    return null;

  return (
    <section
      className="relative py-20 bg-background1 border-t border-border1/20 overflow-hidden"
      id="vehicles"
      ref={sectionRef}
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDeleteSection}
        />
      )}

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center">
          <div className={`flex flex-col items-center ${isInView ? "animate-in fade-in slide-in-from-bottom-5" : "opacity-0"} duration-700`}>
            {sectionData?.badgeText !== "" && (
              <span className="inline-block px-4 py-1.5 mb-3 text-[10px] font-black tracking-[0.3em] text-main uppercase bg-main/10 rounded-full">
                {sectionData?.badgeText || "Engineered for Excellence"}
              </span>
            )}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-6">
              {sectionData?.heading || " Our Fleet"}
            </h2>
            <div className="w-24 h-1.5 bg-main rounded-full"></div>
          </div>
        </div>
      </div>

      {/* 3D Immersive Experience Slider */}
      <div className="w-full mx-auto group">
        <Vehicles3DSlider />
      </div>

      {/* Admin Edit Modal */}
      <VehiclesSectionEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={() => { }} // Snapshot takes care of it
      />
    </section>
  );
};

export default VehiclesSection;
