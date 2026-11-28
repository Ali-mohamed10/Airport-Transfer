import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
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
import * as offersService from "../services/offersService";
import * as meetAndGreetService from "../services/meetAndGreetService";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import AdminControls from "../components/admin/AdminControls";
import OfferModal from "../components/admin/OfferModal";
import OfferBookingModal from "../components/Booking/Offer/OfferBookingModal";
import BookingFormContent from "../components/Booking/Offer/BookingFormContent";
import SEO from "../components/seo/SEO";

const OfferDetails = () => {
  const { id } = useParams();
  const { pathname } = useLocation();
  const isMeetAndGreet = pathname.startsWith("/meet-&-greet");
  const activeService = isMeetAndGreet ? meetAndGreetService : offersService;
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const [activeTab, setActiveTab] = useState("description");
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  useEffect(() => {
    const fetchOfferData = async () => {
      try {
        setLoading(true);
        const offerData = await activeService.getOfferById(id);
        if (!offerData) {
          setError("Offer not found");
          setLoading(false);
          return;
        }
        setOffer(offerData);

        // Removed manual SEO code. Handled by <SEO /> below

        const fetchedImages = await activeService.getOfferImages(id);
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
      if (!offer) return;

      const sections = [];
      if (!offer.hideDescription) sections.push("description");
      if (!offer.hideMoreInfo && (offer.moreInformation || offer.governorate)) sections.push("details");

      (offer.customSections || []).forEach(s => sections.push(s.id));

      if (offer.showPricingTable && offer.pricingTiers?.length > 0) sections.push("pricing");

      if (!offer.hideCancellation && (offer.cancellation || offer.moreInformation?.cancellation)) {
        sections.push("cancellations");
      }

      let current = sections[0] || "description";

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
        await activeService.deleteOffer(id);
        navigate(isMeetAndGreet ? "/meet-&-greet" : "/");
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
      const offerData = await activeService.getOfferById(id);
      setOffer(offerData);
      const fetchedImages = await activeService.getOfferImages(id);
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

  // Prepare breadcrumbs data
  const breadcrumbsList = offer ? [
    { name: "Home", url: "https://egyptairporttransfers.com/" },
    { 
      name: isMeetAndGreet ? "Meet & Greet" : "Offers", 
      url: isMeetAndGreet ? "https://egyptairporttransfers.com/meet-&-greet" : "https://egyptairporttransfers.com/offers" 
    },
    ...(offer.governorate ? [{ name: offer.governorate, url: isMeetAndGreet ? `/meet-&-greet` : `/offers` }] : []),
    { name: offer.title, url: isMeetAndGreet ? `https://egyptairporttransfers.com/meet-&-greet/${id}` : `https://egyptairporttransfers.com/offer/${id}` }
  ] : [];

  return (
    <>
      {offer && (
        <SEO 
          title={`${offer.title} | ${isMeetAndGreet ? "Meet & Greet Egypt" : "Airport Transfer Egypt"}`}
          description={offer.description?.substring(0, 160)}
          keywords={offer.keywords || "airport transfer, luxury cars, booking, ride"}
          image={images[0] || 'https://egyptairporttransfers.com/default-og-image.jpg'}
          breadcrumbs={breadcrumbsList}
        />
      )}
      <div className="min-h-screen bg-background2 pb-20 relative">
        {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <main className="container mx-auto max-w-7xl pt-8 px-4 md:px-10">
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-700">
          {/* Header Section */}
          <div className="mb-6 px-4 md:px-0">
            <div className="flex justify-between items-start">
              {/* Semantic Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="mb-4">
                <ol className="flex items-center space-x-2 text-sm md:text-base font-semibold text-foreground2">
                  <li>
                    <Link to="/" className="hover:text-main transition-colors">Home</Link>
                  </li>
                  <li>
                    <span className="mx-1 text-border1">/</span>
                  </li>
                  <li>
                    <Link to={isMeetAndGreet ? "/meet-&-greet" : "/offers"} className="hover:text-main transition-colors">{isMeetAndGreet ? "Meet & Greet" : "Offers"}</Link>
                  </li>
                  {offer.governorate && (
                    <>
                      <li>
                        <span className="mx-1 text-border1">/</span>
                      </li>
                      <li>
                        <span className="text-foreground1 cursor-default">{offer.governorate}</span>
                      </li>
                    </>
                  )}
                </ol>
              </nav>

              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-sm md:text-lg gap-2 text-main font-bold mb-4 hover:gap-3 transition-all cursor-pointer group"
              >
                <HiOutlineArrowLeft /> Back
              </button>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-foreground1 leading-tight flex-1">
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
              <div className="flex flex-col items-end gap-1">
                {offer.oldPrice && (
                  <span className="text-lg text-foreground2 line-through opacity-60">
                    US$ {offer.oldPrice}
                  </span>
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
                        "w-full h-auto group",
                        "offer-grid-img-zoom-110",
                      ),
                    )}
                    {renderOfferImage(
                      4,
                      "w-full h-auto group relative flex",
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
                  className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                  style={{ scrollBehavior: "smooth" }}
                >
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className="w-full h-auto snap-start flex-shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={img}
                        alt={`${offer.title} - ${i + 1}`}
                        className="w-full h-full object-contain"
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
            <div className="container mx-auto flex items-center justify-between gap-4">
              <ul className="flex flex-wrap items-center gap-4 md:gap-8 text-sm md:text-base font-bold overflow-x-auto scrollbar-hide">
                {!offer.hideDescription && (
                  <li className="relative group flex items-center shrink-0">
                    <a
                      href="#description"
                      onClick={(e) => handleNavClick(e, "description")}
                      className={`transition-colors pb-1 px-1 border-b-4 ${activeTab === "description"
                          ? "text-main border-main"
                          : "text-foreground2 border-transparent hover:text-main"
                        }`}
                    >
                      {offer.descriptionTitle || "Description"}
                    </a>
                  </li>
                )}

                {!offer.hideMoreInfo && (offer.moreInformation || offer.governorate) && (
                  <li className="flex items-center gap-4 md:gap-8 text-border1 shrink-0">
                    <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                    <a
                      href="#details"
                      onClick={(e) => handleNavClick(e, "details")}
                      className={`transition-colors pb-1 px-1 border-b-4 ${activeTab === "details"
                          ? "text-main border-main"
                          : "text-foreground2 border-transparent hover:text-main"
                        }`}
                    >
                      {offer.moreInfoTitle || "More Information"}
                    </a>
                  </li>
                )}


                {!offer.hideCancellation && (offer.cancellation ||
                  offer.moreInformation?.cancellation) && (
                    <li className="flex items-center gap-4 md:gap-8 text-border1 shrink-0">
                      <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                      <a
                        href="#cancellations"
                        onClick={(e) => handleNavClick(e, "cancellations")}
                        className={`transition-colors pb-1 px-1 border-b-4 ${activeTab === "cancellations"
                            ? "text-main border-main"
                            : "text-foreground2 border-transparent hover:text-main"
                          }`}
                      >
                        {offer.cancellationTitle || "Free cancellation"}
                      </a>
                    </li>
                  )}

                {offer.customSections?.map((section) => (
                  <li
                    key={section.id}
                    className="flex items-center gap-4 md:gap-8 text-border1 shrink-0"
                  >
                    <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => handleNavClick(e, section.id)}
                      className={`transition-colors pb-1 px-1 border-b-4 ${activeTab === section.id
                          ? "text-main border-main"
                          : "text-foreground2 border-transparent hover:text-main"
                        }`}
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
                {offer.showPricingTable && offer.pricingTiers?.length > 0 && (
                  <li className="flex items-center gap-4 md:gap-8 text-border1 shrink-0">
                    <span className="h-6 w-[1.5px] bg-border1/50 block"></span>
                    <a
                      href="#pricing"
                      onClick={(e) => handleNavClick(e, "pricing")}
                      className={`transition-colors pb-1 px-1 border-b-4 ${activeTab === "pricing"
                          ? "text-main border-main"
                          : "text-foreground2 border-transparent hover:text-main"
                        }`}
                    >
                      Prices
                    </a>
                  </li>
                )}
              </ul>

              {/* Sticky Price Indicator */}
              {/* <div className="hidden sm:flex items-center gap-3">
                {offer.oldPrice && (
                  <span className="text-sm text-foreground2 line-through opacity-60">
                    ${offer.oldPrice}
                  </span>
                )}
                {offer.price && (
                  <div className="flex items-baseline gap-1 text-green-600 dark:text-green-500 font-bold bg-green-50 dark:bg-green-900/20 px-4 py-1.5 rounded-xl border border-green-200 dark:border-green-800/50 shadow-sm shrink-0">
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">
                      US$
                    </span>
                    <span className="text-xl md:text-2xl italic tracking-tight">
                      {offer.price}
                    </span>
                  </div>
                )}
              </div> */}
            </div>
          </nav>

          {/* Offer Content */}
          <div className="flex flex-col lg:flex-row gap-8 py-4">
            <div className="flex-1 space-y-10">
              {!offer.hideDescription && (
                <div id="description" className="scroll-mt-24">
                <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                  {offer.descriptionTitle || "Description"}
                </h2>
                <p 
                  className="text-foreground1/90 text-sm leading-relaxed whitespace-pre-wrap font-medium"
                >
                  {offer.description}
                </p>
              </div>
            )}

            {/* More Info Section */}
            {!offer.hideMoreInfo && offer.moreInformation && (
              <div id="details" className="space-y-12 scroll-mt-24">
                <div className="space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                    {offer.moreInfoTitle || "More Information"}
                  </h2>

                  <div className="divide-y divide-dotted divide-border1">
                    {/* Governorate Row */}
                    {offer.governorate && (
                      <div className="py-6 flex flex-col md:flex-row items-start gap-4 md:gap-12 group hover:bg-background2/30 transition-colors md:px-4 rounded-xl">
                        <div className="flex items-center gap-3 w-full md:w-64 shrink-0">
                          <span className="text-foreground2 group-hover:text-main transition-colors">
                            <HiOutlineLocationMarker className="text-xl" />
                          </span>
                          <span className="text-lg font-medium text-foreground2">
                            Governorate
                          </span>
                        </div>
                        <div className="text-foreground1 px-4 md:px-0 md:text-lg leading-relaxed flex-1">
                          {offer.governorate}
                        </div>
                      </div>
                    )}

                    {Array.isArray(offer.moreInformation)
                      ? offer.moreInformation.map((item) => (
                        <div
                          key={item.id}
                          className="py-6 flex flex-col md:flex-row items-start gap-4 md:gap-12 group hover:bg-background2/30 transition-colors md:px-4 rounded-xl"
                        >
                          <div className="flex items-center gap-3 w-full md:w-64 shrink-0">
                            <span className="text-foreground2 group-hover:text-main transition-colors text-xl">
                              {resolveIcon(item.icon)}
                            </span>
                            <span className="md:text-lg font-medium text-foreground2">
                              {item.label}
                            </span>
                          </div>
                          <div className="text-foreground1 px-4 md:px-0 md:text-lg leading-relaxed whitespace-pre-wrap flex-1">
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
                                <span className="md:text-lg font-medium text-foreground2">
                                  {config.label}
                                </span>
                              </div>
                              <div className="text-foreground1 px-4 md:px-0 md:text-lg leading-relaxed flex-1">
                                {value}
                              </div>
                            </div>
                          );
                        },
                      )}
                  </div>
                </div>

                {/* Custom Sections */}
                {offer.customSections?.map((section) => (
                  <div
                    key={section.id}
                    id={section.id}
                    className="space-y-6 pt-10 border-t border-border1 scroll-mt-24"
                  >
                    <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                      {section.title}
                    </h2>
                    <p className="px-4 md:px-0 text-sm text-foreground2 leading-relaxed whitespace-pre-wrap">
                      {section.content}
                    </p>
                  </div>
                ))}

                {/* Pricing Table Section */}
                {offer.showPricingTable && offer.pricingTiers?.length > 0 && (
                  <div id="pricing" className="space-y-10 pt-10 border-t border-border1 scroll-mt-24">
                    <div className="flex items-center gap-4">
                      <h2 className="text-xl md:text-2xl font-bold text-foreground1">
                        Prices
                      </h2>
                    </div>

                    <div className="pb-4 max-w-2xl">
                      <div className="flex flex-col md:grid md:grid-cols-3 md:grid-rows-[auto_1fr] border border-border1/50 overflow-hidden shadow-sm bg-background2/30">
                        {offer.pricingTiers.map((tier, idx) => (
                          <div
                            key={tier.id}
                            className={`flex flex-col md:grid md:grid-rows-subgrid md:row-span-2 ${idx !== offer.pricingTiers.length - 1
                                ? 'border-b md:border-b-0 md:border-r border-border1/10'
                                : ''
                              }`}
                          >
                            {/* Header */}
                            <div className="bg-main/70 p-1.5 md:p-2 text-center flex items-center justify-center">
                              <span className="text-white  font-bold text-[10px] md:text-xs uppercase tracking-wider">
                                {tier.label}
                              </span>
                            </div>
                            {/* Price */}
                            <div className="p-3 md:p-4 text-center flex-1 flex flex-col justify-center gap-2 group hover:bg-background1 transition-colors">
                              <div className="text-foreground2 font-medium flex items-center justify-center gap-1">
                                <span className="text-base md:text-lg text-foreground1 font-bold">
                                  ${tier.price}
                                </span>
                              </div>
                              <button 
                                onClick={() => setIsBookingModalOpen(true)}
                                className="w-full max-w-[120px] mx-auto py-1.5 px-3 bg-main text-white text-[9px] font-bold rounded-lg hover:scale-105 active:scale-95 transition-all shadow-md shadow-main/10 uppercase tracking-widest cursor-pointer"
                              >
                                Book Now
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Cancellation Section */}
                {!offer.hideCancellation && (offer.cancellation ||
                  offer.moreInformation?.cancellation) && (
                    <div
                      id="cancellations"
                      className="space-y-6 pt-10 border-t border-border1 scroll-mt-24"
                    >
                      <h2 className="text-xl md:text-2xl font-bold text-foreground1 mb-8">
                        {offer.cancellationTitle || "Free cancellation"}
                      </h2>
                      <p className="px-4 md:px-0 text-sm text-foreground2 leading-relaxed">
                        {offer.cancellation || offer.moreInformation.cancellation}
                      </p>
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Sticky Sidebar for Desktop */}
          <aside className="hidden lg:block lg:w-[450px] shrink-0">
            <div className="sticky top-32 bg-background1 rounded-2xl border border-border1 shadow-2xl shadow-black/5 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-700">
              <div className="p-5 bg-background2 border-b border-border1">
                <h3 className="text-lg font-bold text-foreground1">Book this offer</h3>
              </div>
              <div className="p-5">
                <BookingFormContent offer={offer} isInline={true} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>

      {(isAdmin || isEditor) && (
        <OfferModal
          isOpen={isEditModalOpen}
          mode="edit"
          initialData={offer}
          collectionType={isMeetAndGreet ? "meet-&-greet" : "offers"}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleUpdate}
        />
      )}

      <OfferBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        offer={offer}
      />
    </div>
    </>
  );
};

export default OfferDetails;
