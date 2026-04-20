import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
  getHowItWorksData,
  deleteHowItWorksSection,
} from "../services/howItWorksService";

// Import components
import AdminControls from "../components/admin/AdminControls";
import HowItWorksEditModal from "../components/admin/HowItWorksEditModal";

const CACHE_KEY = "howItWorksDataCache";

// Default logos (Fallbacks)
import acuraLogo from "../assets/imgs/how it works/AC.svg";
import audiLogo from "../assets/imgs/how it works/Frame 27.svg";
import jaguarLogo from "../assets/imgs/how it works/Jaguar.svg";
import hondaLogo from "../assets/imgs/how it works/LGF7SA.tif_1_.svg";
import nissanLogo from "../assets/imgs/how it works/Nissan.svg";
import volvoLogo from "../assets/imgs/how it works/Volvo.svg";

const HowItWorks = () => {
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [sectionData, setSectionData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });

  const [loading, setLoading] = useState(!sectionData);

  const fetchSectionData = async () => {
    try {
      const data = await getHowItWorksData();
      if (data) {
        setSectionData(data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to load Partner Logos data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSectionData();
  }, []);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the logos section?")) {
      try {
        await deleteHowItWorksSection();
        fetchSectionData();
      } catch (error) {
        alert("Failed to delete section");
      }
    }
  };

  const defaultLogos = [
    { name: "Honda", src: hondaLogo },
    { name: "Jaguar", src: jaguarLogo },
    { name: "Nissan", src: nissanLogo },
    { name: "Volvo", src: volvoLogo },
    { name: "Audi", src: audiLogo },
    { name: "Acura", src: acuraLogo },
  ];

  const activeLogos =
    sectionData?.logos?.length > 0
      ? sectionData.logos.map((src, i) => ({ name: `Logo-${i}`, src }))
      : defaultLogos;

  if (!loading && sectionData?.isActive === false && !isAdmin) return null;

  return (
    <section
      id="partners-logos"
      className="relative py-12 bg-background2 overflow-hidden border-t border-border1"
    >
      {/* Admin Controls */}
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="container mx-auto px-4">
        {/* Logos Section - Infinite Scroll */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <div
            className="relative w-full overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            }}
          >
            <div className="flex w-max group animate-infinite-scroll">
              {/* Original Set */}
              <div className="flex items-center gap-12 md:gap-24 px-6 md:px-12">
                {activeLogos.map((logo, index) => (
                  <div
                    key={`${logo.name}-${index}`}
                    className="shrink-0 transition-all duration-300"
                  >
                    <img
                      src={logo.src}
                      alt={logo.name}
                      loading="lazy"
                      className="h-7 md:h-10 w-auto object-contain cursor-pointer transition-transform hover:scale-110"
                    />
                  </div>
                ))}
              </div>
              {/* Duplicate set for seamless loop */}
              <div
                className="flex items-center gap-12 md:gap-24 px-6 md:px-12"
                aria-hidden="true"
              >
                {activeLogos.map((logo, index) => (
                  <div
                    key={`${logo.name}-clone-${index}`}
                    className="shrink-0 transition-all duration-300"
                  >
                    <img
                      src={logo.src}
                      alt={logo.name}
                      loading="lazy"
                      className="h-7 md:h-10 w-auto object-contain cursor-pointer transition-transform hover:scale-110"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Admin Edit Modal */}
      <HowItWorksEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={fetchSectionData}
      />
    </section>
  );
};

export default HowItWorks;
