import { useState } from "react";
import { HiShieldCheck, HiUser, HiLifebuoy } from "react-icons/hi2";
import { FaCar } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import {
  deleteWhyChooseUsSection,
} from "../services/whyChooseUsService";

// Import components
import AdminControls from "../components/admin/AdminControls";
import WhyChooseUsEditModal from "../components/admin/WhyChooseUsEditModal";

// Import images
import audiImage from "../assets/imgs/why choose us/BMW.png";
import vectorBg from "../assets/imgs/why choose us/Vector.webp";

import { useFirestore } from "../context/FirestoreContext";

const WhyChooseUs = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { siteContent } = useFirestore();
  const sectionData = siteContent?.whyChooseUsSection;

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide this section?")) {
      try {
        await deleteWhyChooseUsSection();
      } catch {
        alert("Failed to delete section");
      }
    }
  };

  const defaultFeatures = [
    {
      id: 1,
      title: "Wherever you go, we cover all Egypt.",
      description:
        "Egypt Airports, Egypt ports, Egypt hotels and private accommodations.",
      icon: <HiShieldCheck className="text-xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 2,
      title: "With our experienced drivers ",
      description:
        "enjoy a stress-free arrival and a safe journey anywhere in Egypt,We’ve got you covered.",
      icon: <HiUser className="text-xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 3,
      title: "24/7 Booking",
      description:
        "Instant booking for a stress-free arrival.\n",
      icon: <FaCar className="text-xl" />,
      bg: "bg-blue-50",
    },
    {
      id: 4,
      title: "24/7 technical support",
      description:
        "Contact the V Egypt support team anytime you encounter a problem.",
      icon: <HiLifebuoy className="text-xl" />,
      bg: "bg-blue-50",
    },
  ];



  const activeFeatures =
    sectionData?.features?.length > 0
      ? sectionData.features.map((f, i) => ({
        ...f,
        icon: defaultFeatures[i % defaultFeatures.length].icon,
        bg: defaultFeatures[i % defaultFeatures.length].bg,
        id: i + 1,
      }))
      : defaultFeatures;

  if (sectionData?.isActive === false && !isAdmin && !isEditor) return null;

  return (
    <section
      id="why-choose-us"
      className="relative py-20 bg-background1 overflow-hidden"
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20 gap-y-30">
          {/* Left Side: Images */}
          <div
            className="relative flex-1 animate-in fade-in slide-in-from-left-5 duration-1000"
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
          </div>

          {/* Right Side: Content */}
          <div className="flex-1">
            <div
              className="mb-8 animate-in fade-in slide-in-from-bottom-5 duration-700"
            >
              {sectionData?.subtitle !== "" && (
                <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-blue-50 rounded-full">
                  {sectionData?.subtitle || "WHY CHOOSE US"}
                </span>
              )}
              <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-6 leading-tight">
                {sectionData?.title ||
                  "V EGYPT SEAMLESS TRANSFERS, ANYTIME, ANYWHERE IN EGYPT"}
              </h2>
            </div>

            {/* Features List */}
            <div className="space-y-6">
              {activeFeatures.map((feature, index) => (
                <div
                  key={feature.id}
                  className="flex items-start gap-4 group animate-in fade-in slide-in-from-right-5 duration-500"
                  style={{ animationDelay: `${index * 150}ms` }}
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
                </div>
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
        onUpdate={() => { }} // Snapshot takes care of it
      />
    </section>
  );
};

export default WhyChooseUs;
