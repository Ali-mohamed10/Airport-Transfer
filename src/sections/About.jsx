import { useState, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useInView,
} from "framer-motion";
import { HiCheckBadge, HiClock, HiMapPin, HiStar } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import { getAboutData, deleteAboutSection } from "../services/aboutService";

// Static asset imports (Defaults)
import aboutImg from "../assets/imgs/about/about-transfer.webp";

// Components
import AdminControls from "../components/admin/AdminControls";
import AboutEditModal from "../components/admin/AboutEditModal";
import AboutSkeleton from "../components/Skeletons/AboutSkeleton";

const CACHE_KEY = "aboutDataCache";

const StatCounter = ({ value }) => {
  const count = useMotionValue(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const numericValue = parseInt(value.replace(/[^0-9]/g, "")) || 0;
  const suffix = value.replace(/[0-9]/g, "");

  const rounded = useTransform(
    count,
    (latest) => Math.round(latest).toLocaleString() + suffix,
  );

  useEffect(() => {
    if (isInView) {
      animate(count, numericValue, { duration: 2, ease: "easeOut" });
    }
  }, [isInView, count, numericValue]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
};

const About = () => {
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // 1. Initialize from localStorage for instant display
  const [aboutData, setAboutData] = useState(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  
  // 2. Loading is false if we have cached data, true otherwise
  const [loading, setLoading] = useState(!aboutData);

  const fetchAboutData = async () => {
    try {
      const data = await getAboutData();
      if (data) {
        setAboutData(data);
        // 3. Cache the fresh data
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to load about data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAboutData();
  }, []);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the About Section?")) {
      try {
        await deleteAboutSection();
        fetchAboutData();
      } catch (error) {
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
          desc: "We serve all 27 governorates across Egypt, 24/7.",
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

  // 4. Conditional Rendering: Show skeleton if loading and no cache
  if (loading && !aboutData) {
    return <AboutSkeleton />;
  }

  const activeHighlights =
    aboutData?.highlights?.length > 0
      ? aboutData.highlights.map((h, i) => ({
          ...h,
          icon: defaultHighlights[i % defaultHighlights.length].icon,
        }))
      : defaultHighlights;

  const activeStats =
    aboutData?.stats?.length > 0 ? aboutData.stats : defaultStats;

  if (!loading && aboutData?.isActive === false && !isAdmin) return null;

  return (
    <section
      id="about"
      className="relative py-20 bg-background2 overflow-hidden"
    >
      {/* Admin Controls */}
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left Side: Image Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex-1 relative"
          >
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
          </motion.div>

          {/* Right Side: Text Content */}
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-widest text-main uppercase bg-main/10 rounded-full">
                {aboutData?.badge || "Professional Airport Transfers"}
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-foreground1 mb-6 leading-[1.1]">
                {aboutData?.title || (
                  <>
                    Your Premier Choice for{" "}
                    <span className="text-main">Luxury Travel</span> in Egypt
                  </>
                )}
              </h2>
              <p className="text-foreground2 text-lg leading-relaxed mb-10 max-w-2xl">
                {aboutData?.description || (
                  <>
                    We are proud to serve all governorates across Egypt, from
                    Alexandria to Aswan. Our fleet includes a wide range of
                    modern vehicles including <strong>Sedans</strong>,{" "}
                    <strong>SUVs</strong>, and <strong>Vans</strong> to suit all
                    your travel needs and budgets.
                  </>
                )}
              </p>
            </motion.div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {activeHighlights.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-2xl hover:bg-background1 transition-colors duration-300 border border-transparent hover:border-main/10"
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
                </motion.div>
              ))}
            </div>

            {/* Stats Row */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-12 pt-8 border-t border-border1"
            >
              {activeStats.map((stat, index) => (
                <div key={index} className="flex flex-col text-main">
                  <span className="text-3xl font-black">
                    <StatCounter value={stat.value} />
                  </span>
                  <span className="text-sm font-medium">{stat.label}</span>
                </div>
              ))}
            </motion.div>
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
        onUpdate={fetchAboutData}
      />
    </section>
  );
};

export default About;
