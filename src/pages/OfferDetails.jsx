import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiChevronLeft,
  HiChevronRight,
  HiOutlineArrowLeft,
  HiOutlineClock,
  HiOutlineInformationCircle,
  HiOutlineCalendar,
  HiOutlineTicket,
  HiOutlineUserGroup,
  HiOutlineSparkles,
  HiOutlineHeart,
  HiOutlineLocationMarker,
} from "react-icons/hi";
import { resolveIcon } from "../utils/iconResolver";
import {
  getOfferById,
  getOfferImages,
  deleteOffer,
} from "../services/offersService";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import AdminControls from "../components/admin/AdminControls";
import OfferModal from "../components/admin/OfferModal";

const OfferDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const [activeTab, setActiveTab] = useState("description");
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const fetchOfferData = async () => {
      try {
        setLoading(true);
        const offerData = await getOfferById(id);
        if (!offerData) {
          setError("Offer not found");
          setLoading(false);
          return;
        }
        setOffer(offerData);
        document.title = `${offerData.title} | Offers`;

        const fetchedImages = await getOfferImages(id);
        if (fetchedImages && fetchedImages.length > 0) {
          setImages(fetchedImages);
        } else if (offerData.image) {
          setImages([offerData.image]);
        }
      } catch (err) {
        console.error("Error fetching offer details:", err);
        setError("An error occurred while fetching the offer.");
      } finally {
        setLoading(false);
      }
    };

    fetchOfferData();
  }, [id]);

  const nextSlide = () => {
    if (images.length <= 1) return;
    const newIdx = (currentSlide + 1) % images.length;
    setCurrentSlide(newIdx);
    scrollToSlide(newIdx);
  };

  const prevSlide = () => {
    if (images.length <= 1) return;
    const newIdx = currentSlide === 0 ? images.length - 1 : currentSlide - 1;
    setCurrentSlide(newIdx);
    scrollToSlide(newIdx);
  };

  const scrollToSlide = (idx) => {
    if (sliderRef.current) {
      const slideWidth = sliderRef.current.clientWidth;
      sliderRef.current.scrollTo({
        left: slideWidth * idx,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = (e) => {
    const scrollPosition = e.target.scrollLeft;
    const slideWidth = e.target.clientWidth;
    const newIndex = Math.round(scrollPosition / slideWidth);
    if (newIndex !== currentSlide) {
      setCurrentSlide(newIndex);
    }
  };

  useEffect(() => {
    const handlePageScroll = () => {
      const sections = ["description", "details", "cancellations"];
      let current = "description";

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 200) {
            current = section;
          }
        }
      }
      setActiveTab(current);
    };

    window.addEventListener("scroll", handlePageScroll);
    handlePageScroll(); // Trigger once on mount

    return () => window.removeEventListener("scroll", handlePageScroll);
  }, [offer]);

  const handleNavClick = (e, targetId) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this offer? This action cannot be undone.",
      )
    ) {
      try {
        setLoading(true);
        await deleteOffer(id);
        navigate("/");
      } catch (err) {
        console.error("Error deleting offer:", err);
        alert("Failed to delete offer. Please try again.");
        setLoading(false);
      }
    }
  };

  const handleUpdate = async () => {
    // Refresh offer data
    try {
      const offerData = await getOfferById(id);
      setOffer(offerData);
      const fetchedImages = await getOfferImages(id);
      if (fetchedImages && fetchedImages.length > 0) {
        setImages(fetchedImages);
      }
    } catch (err) {
      console.error("Error refreshing offer data:", err);
    }
  };

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background2">
        <h2 className="text-2xl font-bold text-foreground1 mb-4">{error}</h2>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-main text-white rounded-xl font-bold flex items-center gap-2"
        >
          <HiOutlineArrowLeft /> Back to Home
        </button>
      </div>
    );
  }

  const renderOfferImage = (
    index,
    wrapperClass,
    imgClass = "offer-grid-img",
  ) => (
    <div key={index} className={`overflow-hidden ${wrapperClass}`}>
      <img
        src={images[index]}
        alt={`${offer.title} ${index + 1}`}
        className={imgClass}
        loading="lazy"
      />
      {index === 4 && images.length > 5 && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-2xl font-bold backdrop-blur-sm">
          +{images.length - 5}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background2 pb-20 relative">
      {isAdmin && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <main className="container mx-auto max-w-7xl mt-8 px-4 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header Section */}
          <div className="mb-6 px-4 md:px-0">
            {offer.governorate && (
              <div className="flex justify-between">
                <div className="text-main/80 text-sm md:text-base font-semibold mb-2 flex items-center gap-2">
                  <span className="hover:text-main cursor-pointer transition-colors">
                    Egypt
                  </span>
                  <span>•</span>
                  <span className="hover:text-main cursor-pointer transition-colors">
                    {offer.governorate}
                  </span>
                </div>
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center text-lg gap-2 text-main font-bold mb-4 hover:gap-3 transition-all cursor-pointer group"
                >
                  <HiOutlineArrowLeft /> Back
                </button>
              </div>
            )}
            <h1 className="text-3xl md:text-4xl font-bold text-foreground1 leading-tight flex-1">
              {offer.title}
            </h1>
            <div className="flex justify-between flex-wrap gap-2">
              {offer.rating > 0 && (
                <div className="flex gap-1 mt-2">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-xl ${i < offer.rating ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              )}
              {offer.price && (
                <div className="text-green-600 italic font-bold text-3xl md:text-4xl shrink-0 flex items-baseline gap-1">
                  <span className="text-lg md:text-xl font-bold uppercase tracking-widest opacity-80">
                    US$
                  </span>
                  {offer.price}
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Image Grid for md+ screens */}
          {images.length > 0 && (
            <div className="hidden md:flex h-fit gap-2 mb-10 w-full items-center">
              {images.length === 1 &&
                renderOfferImage(0, "w-full h-full relative")}
              {images.length === 2 &&
                [0, 1].map((i) => renderOfferImage(i, "w-1/2 h-fit"))}
              {images.length === 3 && (
                <>
                  {renderOfferImage(0, "w-1/2 h-full")}
                  <div className="w-1/2 h-full flex flex-col gap-2">
                    {[1, 2].map((i) => renderOfferImage(i, "h-1/2 w-full"))}
                  </div>
                </>
              )}
              {images.length === 4 && (
                <>
                  {renderOfferImage(0, "w-1/2 h-full rounded-l-2xl")}
                  <div className="w-1/2 h-full flex flex-col gap-2">
                    {renderOfferImage(1, "h-1/2 w-full rounded-tr-2xl")}
                    <div className="h-1/2 w-full flex gap-2">
                      {renderOfferImage(2, "w-1/2 h-full")}
                      {renderOfferImage(3, "w-1/2 h-full rounded-br-2xl")}
                    </div>
                  </div>
                </>
              )}
              {images.length >= 5 && (
                <>
                  {renderOfferImage(
                    0,
                    "w-1/2 h-full relative group",
                    "offer-grid-img-zoom-105",
                  )}
                  <div className="w-1/2 grid grid-cols-2 grid-rows-2 gap-2 h-max">
                    {[1, 2, 3].map((i) =>
                      renderOfferImage(
                        i,
                        "w-full h-fit group",
                        "offer-grid-img-zoom-110",
                      ),
                    )}
                    {renderOfferImage(
                      4,
                      "w-full h-fit group relative flex",
                      "offer-grid-img-zoom-110",
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Slider for Mobile screens */}
          <div className="md:hidden relative w-full h-fit aspect-video sm:aspect-4/3 mb-8 bg-black/5">
            {images.length > 0 ? (
              <>
                <div
                  ref={sliderRef}
                  onScroll={handleScroll}
                  className="flex w-full h-fit overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                  style={{ scrollBehavior: "smooth" }}
                >
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className="w-full h-fit snap-start flex-shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={img}
                        alt={`${offer.title} - ${i + 1}`}
                        className="w-full h-full object-cover"
                        loading={i === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  ))}
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevSlide}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors z-10 cursor-pointer backdrop-blur-sm"
                    >
                      <HiChevronLeft className="text-xl" />
                    </button>
                    <button
                      onClick={nextSlide}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors z-10 cursor-pointer backdrop-blur-sm"
                    >
                      <HiChevronRight className="text-xl" />
                    </button>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => scrollToSlide(idx)}
                          className={`w-2 h-2 rounded-full transition-all cursor-pointer ${currentSlide === idx ? "bg-main w-5" : "bg-white/40"}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-foreground2">
                No Image available
              </div>
            )}
          </div>

          {/* Sticky Navigation Bar */}
          <nav className="sticky top-16 z-30 bg-background2/90 backdrop-blur-lg border-b border-border1 py-4 transition-all">
            <div className="container mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
              <ul className="flex items-center gap-4 md:gap-8 text-sm md:text-base font-bold overflow-x-auto scrollbar-hide">
                <li className="relative group flex items-center shrink-0">
                  <a
                    href="#description"
                    onClick={(e) => handleNavClick(e, "description")}
                    className={`transition-colors pb-1 px-1 border-b-4 ${
                      activeTab === "description"
                        ? "text-main border-main"
                        : "text-foreground2 border-transparent hover:text-main"
                    }`}
                  >
                    Description
                  </a>
                </li>

                <li className="flex items-center gap-4 md:gap-8 text-border1 shrink-0">
                  <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                  <a
                    href="#details"
                    onClick={(e) => handleNavClick(e, "details")}
                    className={`transition-colors pb-1 px-1 border-b-4 ${
                      activeTab === "details"
                        ? "text-main border-main"
                        : "text-foreground2 border-transparent hover:text-main"
                    }`}
                  >
                    Details
                  </a>
                </li>

                {(offer.cancellation ||
                  offer.moreInformation?.cancellation) && (
                  <li className="flex items-center gap-4 md:gap-8 text-border1 shrink-0">
                    <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                    <a
                      href="#cancellations"
                      onClick={(e) => handleNavClick(e, "cancellations")}
                      className={`transition-colors pb-1 px-1 border-b-4 ${
                        activeTab === "cancellations"
                          ? "text-main border-main"
                          : "text-foreground2 border-transparent hover:text-main"
                      }`}
                    >
                      Cancellations
                    </a>
                  </li>
                )}
              </ul>

              {/* Sticky Price Indicator */}
              {offer.price && (
                <div className="hidden sm:flex items-baseline gap-1 text-green-600 dark:text-green-500 font-bold bg-green-50 dark:bg-green-900/20 px-4 py-1.5 rounded-xl border border-green-200 dark:border-green-800/50 shadow-sm shrink-0">
                  <span className="text-sm font-bold uppercase tracking-widest opacity-80">
                    US$
                  </span>
                  <span className="text-xl md:text-2xl italic tracking-tight">
                    {offer.price}
                  </span>
                </div>
              )}
            </div>
          </nav>

          {/* Offer Content */}
          <div className="p-4 md:p-8 space-y-10">
            <div id="description" className="scroll-mt-24">
              <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                Description
              </h2>
              <p className="text-foreground2 text-lg md:text-xl leading-relaxed whitespace-pre-wrap max-w-5xl">
                {offer.description}
              </p>
            </div>

            {/* More Info Section */}
            {offer.moreInformation && (
              <div id="details" className="space-y-12 scroll-mt-24">
                <div className="space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                    More Information
                  </h2>

                  <div className="divide-y divide-dotted divide-border1">
                    {/* Governorate Row */}
                    {offer.governorate && (
                      <div className="py-6 flex flex-col md:flex-row items-start gap-4 md:gap-12 group hover:bg-background2/30 transition-colors px-4 rounded-xl">
                        <div className="flex items-center gap-3 w-full md:w-64 shrink-0">
                          <span className="text-foreground2 group-hover:text-main transition-colors">
                            <HiOutlineLocationMarker className="text-xl" />
                          </span>
                          <span className="text-lg font-medium text-foreground2">
                            Governorate
                          </span>
                        </div>
                        <div className="text-foreground1 text-lg leading-relaxed flex-1">
                          {offer.governorate}
                        </div>
                      </div>
                    )}

                    {Array.isArray(offer.moreInformation)
                      ? offer.moreInformation.map((item) => (
                          <div
                            key={item.id}
                            className="py-6 flex flex-col md:flex-row items-start gap-4 md:gap-12 group hover:bg-background2/30 transition-colors px-4 rounded-xl"
                          >
                            <div className="flex items-center gap-3 w-full md:w-64 shrink-0">
                              <span className="text-foreground2 group-hover:text-main transition-colors text-xl">
                                {resolveIcon(item.icon)}
                              </span>
                              <span className="text-lg font-medium text-foreground2">
                                {item.label}
                              </span>
                            </div>
                            <div className="text-foreground1 text-lg leading-relaxed whitespace-pre-wrap flex-1">
                              {item.value}
                            </div>
                          </div>
                        ))
                      : Object.entries(offer.moreInformation || {}).map(
                          ([key, value]) => {
                            if (!value || key === "cancellation") return null;

                            const infoConfigs = {
                              duration: {
                                label: "Duration",
                                icon: <HiOutlineClock className="text-xl" />,
                              },
                              included: {
                                label: "Included",
                                icon: (
                                  <HiOutlineInformationCircle className="text-xl" />
                                ),
                              },
                              bookingInfo: {
                                label: "When to book?",
                                icon: <HiOutlineCalendar className="text-xl" />,
                              },
                              voucherType: {
                                label: "Type of voucher",
                                icon: <HiOutlineTicket className="text-xl" />,
                              },
                              accessibility: {
                                label: "Accessibility",
                                icon: (
                                  <HiOutlineUserGroup className="text-xl" />
                                ),
                              },
                              sustainability: {
                                label: "Sustainability conditions",
                                icon: <HiOutlineSparkles className="text-xl" />,
                              },
                              pets: {
                                label: "Pets",
                                icon: <HiOutlineHeart className="text-xl" />,
                              },
                            };

                            const config = infoConfigs[key] || {
                              label: key
                                .replace(/([A-Z])/g, " $1")
                                .replace(/^./, (str) => str.toUpperCase()),
                              icon: (
                                <HiOutlineInformationCircle className="text-xl" />
                              ),
                            };

                            return (
                              <div
                                key={key}
                                className="py-6 flex flex-col md:flex-row items-start gap-4 md:gap-12 group hover:bg-background2/30 transition-colors px-4 rounded-xl"
                              >
                                <div className="flex items-center gap-3 w-full md:w-64 shrink-0">
                                  <span className="text-foreground2 group-hover:text-main transition-colors">
                                    {config.icon}
                                  </span>
                                  <span className="text-lg font-medium text-foreground2">
                                    {config.label}
                                  </span>
                                </div>
                                <div className="text-foreground1 text-lg leading-relaxed flex-1">
                                  {value}
                                </div>
                              </div>
                            );
                          },
                        )}
                  </div>
                </div>

                {/* Cancellation Section */}
                {(offer.cancellation ||
                  offer.moreInformation?.cancellation) && (
                  <div
                    id="cancellations"
                    className="space-y-6 pt-10 border-t border-border1 scroll-mt-24"
                  >
                    <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                      Free cancellation
                    </h2>
                    <p className="text-lg text-foreground2 leading-relaxed">
                      {offer.cancellation || offer.moreInformation.cancellation}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </main>

      {isAdmin && (
        <OfferModal
          isOpen={isEditModalOpen}
          mode="edit"
          initialData={offer}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
};

export default OfferDetails;
