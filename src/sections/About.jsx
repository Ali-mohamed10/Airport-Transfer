import { useState, useEffect, useRef } from "react";
import { HiCheckBadge, HiClock, HiMapPin, HiStar } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import { deleteAboutSection } from "../services/aboutService";
import aboutImg from "../assets/imgs/about/vip car.webp";
import AdminControls from "../components/admin/AdminControls";
import AboutEditModal from "../components/admin/AboutEditModal";
import { useCountUp } from "../hooks/useCountUp";

import { useFirestore } from "../context/FirestoreContext";

const StatCounter = ({ value }) => {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const numericValue = parseInt(value.replace(/[^0-9]/g, "")) || 0;
  const suffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const count = useCountUp(numericValue, 2000, isInView);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

const About = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { siteContent } = useFirestore();
  const aboutData = siteContent?.aboutSection;

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the About Section?")) {
      try {
        await deleteAboutSection();
      } catch {
        alert("Failed to delete section");
      }
    }
  };

  const defaultHighlights = [
    {
      title: "Licensed & Insured",
      desc: "Fully professional and legal operations across Egypt.",
      icon: <HiCheckBadge className="text-xl" />,
    },
    {
      title: "24/7 Availability",
      desc: "Day or night, we are ready to pick you up from any airport.",
      icon: <HiClock className="text-xl" />,
    },
    {
      title: "Nationwide Coverage",
      desc: "Cairo, Hurghada, Sharm El-Sheikh, and more.",
      icon: <HiMapPin className="text-xl" />,
    },
    {
      title: "Premium Experience",
      desc: "Modern fleet and professional multilingual drivers.",
      icon: <HiStar className="text-xl" />,
    },
  ];

  const defaultStats = [
    { label: "Happy Clients", value: "10K+" },
    { label: "Luxury Cars", value: "150+" },
    { label: "Egypt Cities", value: "20+" },
  ];

  const activeHighlights =
    aboutData?.highlights?.length > 0
      ? aboutData.highlights.map((h, i) => ({
          ...h,
          icon: defaultHighlights[i % defaultHighlights.length].icon,
        }))
      : defaultHighlights;

  const activeStats =
    aboutData?.stats?.length > 0 ? aboutData.stats : defaultStats;

  // If admin explicitly deactivated the section, hide it (but only after data loaded)
  if (aboutData?.isActive === false && !isAdmin && !isEditor) return null;

  return (
    <section
      id="about"
      className="relative py-20 bg-background2 overflow-hidden"
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="mx-auto px-4 lg:px-8 max">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left Side: Image Content */}
          <div className="flex-1 relative animate-in fade-in slide-in-from-left-5 duration-1000">
            <div className="relative rounded-3xl overflow-hidden shadow-xl shadow-gray-700 z-10 w-full group">
              <img
                src={aboutData?.image || aboutImg}
                alt="Professional Airport Transfer Egypt"
                loading="lazy"
                className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-main/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-main/5 rounded-full blur-3xl -z-10"></div>
          </div>

          {/* Right Side: Text Content */}
          <div className="flex-1">
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-700">
              {aboutData?.badge !== "" && (
                <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-blue-50 rounded-full">
                  {aboutData?.subtitle || "ABOUT V EGYPT"}
                </span>
              )}
              <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-6 leading-tight">
                {aboutData?.title ||
                  "Your Premier Choice for Luxury Travel in Egypt"}
              </h2>
              <p className="text-foreground2 text-lg leading-relaxed mb-8">
                {aboutData?.description ||
                  "Experience seamless, stress-free transportation across Egypt. From Cairo's bustling streets to the serene resorts of the Red Sea, we provide punctual and professional airport transfer services tailored to your needs."}
              </p>
            </div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {activeHighlights.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 rounded-2xl hover:bg-background1 transition-colors duration-300 border border-transparent hover:border-main/10 animate-in fade-in slide-in-from-bottom-5 duration-500"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-10 h-10 shrink-0 bg-main/10 text-main flex items-center justify-center rounded-xl">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground1 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-foreground2 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats Row */}
            <div className="flex flex-wrap items-center justify-center gap-12 pt-8 border-t border-border1 animate-in fade-in duration-700 delay-500">
              {activeStats.map((stat, index) => (
                <div key={index} className="flex flex-col text-main">
                  <span className="text-3xl font-bold">
                    <StatCounter value={stat.value} />
                  </span>
                  <span className="text-sm font-medium">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Edit Modal */}
      <AboutEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={
          aboutData || {
            title: "Your Premier Choice for Luxury Travel in Egypt",
            badge: "Professional Airport Transfers",
            description:
              "We are proud to serve all governorates across Egypt, from Alexandria to Aswan. Our fleet includes a wide range of modern vehicles including Sedans, SUVs, and Vans to suit all your travel needs and budgets.",
            image: aboutImg,
            highlights: defaultHighlights.map(({ title, desc }) => ({
              title,
              desc:
                title === "Nationwide Coverage"
                  ? "We serve all 27 governorates across Egypt, 24/7."
                  : desc,
            })),
            stats: defaultStats,
          }
        }
        onUpdate={() => {}} // Snapshot takes care of it
      />
    </section>
  );
};

export default About;
