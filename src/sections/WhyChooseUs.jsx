import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiShieldCheck, HiUser, HiLifebuoy } from "react-icons/hi2";
import { FaCar } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import {
  getWhyChooseUsData,
  deleteWhyChooseUsSection,
} from "../services/whyChooseUsService";

// Import components
import AdminControls from "../components/admin/AdminControls";
import WhyChooseUsEditModal from "../components/admin/WhyChooseUsEditModal";
import WhyChooseUsSkeleton from "../components/Skeletons/WhyChooseUsSkeleton";

// Import images
import audiImage from "../assets/imgs/why choose us/Audi.webp";
import vectorBg from "../assets/imgs/why choose us/Vector.webp";

const CACHE_KEY = "whyChooseUsDataCache";

const WhyChooseUs = () => {
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // 1. Initialize from localStorage for instant display
  const [sectionData, setSectionData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  
  // 2. Loading is false if we have cached data, true otherwise
  const [loading, setLoading] = useState(!sectionData);

  const fetchSectionData = async () => {
    try {
      const data = await getWhyChooseUsData();
      if (data) {
        setSectionData(data);
        // 3. Cache the fresh data
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to load Why Choose Us data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSectionData();
  }, []);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide this section?")) {
      try {
        await deleteWhyChooseUsSection();
        fetchSectionData();
      } catch (error) {
        alert("Failed to delete section");
      }
    }
  };

  const defaultFeatures = [
    {
      id: 1,
      title: "Best price guaranteed",
      description:
        "Find a lower price? We’ll refund you 100% of the difference.",
      icon: <HiShieldCheck className="text-2xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 2,
      title: "Experience driver",
      description:
        "Don’t have driver? Don’t worry, we have many experienced driver for you.",
      icon: <HiUser className="text-2xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 3,
      title: "24 hour car delivery",
      description:
        "Book your car anytime and we will deliver it directly to you.",
      icon: <FaCar className="text-2xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 4,
      title: "24/7 technical support",
      description:
        "Have a question? Contact Rentcars support any time when you have problem.",
      icon: <HiLifebuoy className="text-2xl" />,
      bg: "bg-blue-50",
    },
  ];

  // 4. Conditional Rendering: Show skeleton if loading and no cache
  if (loading && !sectionData) {
    return <WhyChooseUsSkeleton />;
  }

  const activeFeatures =
    sectionData?.features?.length > 0
      ? sectionData.features.map((f, i) => ({
          ...f,
          icon: defaultFeatures[i % defaultFeatures.length].icon,
          bg: defaultFeatures[i % defaultFeatures.length].bg,
          id: i + 1,
        }))
      : defaultFeatures;

  if (!loading && sectionData?.isActive === false && !isAdmin) return null;

  return (
    <section
      id="why-choose-us"
      className="relative py-20 bg-background1 overflow-hidden"
    >
      {/* Admin Controls */}
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20 gap-y-30">
          {/* Left Side: Images */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative flex-1"
          >
            {/* Background Vector */}
            <img
              src={vectorBg}
              loading="lazy"
              alt="Background Design"
              className="absolute -top-10 -left-10 w-full h-auto max-w-[500px] pointer-events-none"
            />
            {/* Car Image */}
            <div className="relative z-10">
              <img
                src={sectionData?.image || audiImage}
                loading="lazy"
                alt="Why Choose Us"
                className="w-full h-auto object-contain drop-shadow-2xl"
              />
            </div>
          </motion.div>

          {/* Right Side: Content */}
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-blue-50 rounded-full">
                {sectionData?.subtitle || "WHY CHOOSE US"}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-6 leading-tight">
                {sectionData?.title ||
                  "We offer the best experience with our rental deals"}
              </h2>
            </motion.div>

            {/* Features List */}
            <div className="space-y-6">
              {activeFeatures.map((feature, index) => (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="flex items-start gap-4 group"
                >
                  <div
                    className={`shrink-0 w-12 h-12 flex items-center justify-center rounded-2xl ${feature.bg} text-main group-hover:bg-main group-hover:text-white transition-all duration-300 shadow-sm`}
                  >
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground1 mb-1 group-hover:text-main transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-foreground2 text-sm leading-relaxed max-w-md">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <WhyChooseUsEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={
          sectionData || {
            title: "We offer the best experience with our rental deals",
            subtitle: "WHY CHOOSE US",
            image: audiImage,
            features: defaultFeatures.map(({ title, description }) => ({
              title,
              description,
            })),
          }
        }
        onUpdate={fetchSectionData}
      />
    </section>
  );
};

export default WhyChooseUs;
