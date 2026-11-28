import { useRef, useState } from "react";
import { HiStar, HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../context/AuthContext";
import { HiUserCircle } from "react-icons/hi";
import { VscTrash } from "react-icons/vsc";
import CountryFlag from "../components/common/CountryFlag";
import { useFirestore } from "../context/FirestoreContext";
import { deleteTestimonialsSection } from "../services/testimonialsSectionService";
import { lazy, Suspense } from "react";
const AdminControls = lazy(() => import("../components/admin/AdminControls"));
const TestimonialsSectionEditModal = lazy(
  () => import("../components/admin/TestimonialsSectionEditModal"),
);

// Import images (as fallback)

const getCountryCode = (data) => {
  if (data.userCountryCode) return data.userCountryCode.toLowerCase();
  if (data.countryCode) return data.countryCode.toLowerCase();
  if (!data.userCountry) return "eg";

  const name = data.userCountry.toLowerCase().trim();
  if (
    name.includes("egypt") ||
    name.includes("cairo") ||
    name.includes("giza") ||
    name.includes("alexandria")
  )
    return "eg";
  if (
    name.includes("london") ||
    name.includes("uk") ||
    name.includes("united kingdom") ||
    name.includes("england") ||
    name.includes("britain") ||
    name.includes("gb")
  )
    return "gb";
  if (
    name.includes("usa") ||
    name.includes("united states") ||
    name.includes("america") ||
    name.includes("us")
  )
    return "us";
  if (name.includes("germany") || name.includes("de")) return "de";
  if (name.includes("france") || name.includes("fr")) return "fr";
  if (name.includes("italy") || name.includes("it")) return "it";
  if (name.includes("saudi") || name.includes("ksa") || name.includes("sa"))
    return "sa";
  if (
    name.includes("uae") ||
    name.includes("dubai") ||
    name.includes("emirates") ||
    name.includes("ae")
  )
    return "ae";
  if (name.includes("kuwait") || name.includes("kw")) return "kw";
  if (name.includes("qatar") || name.includes("qa")) return "qa";
  if (name.includes("bahrain") || name.includes("bh")) return "bh";
  if (name.includes("oman") || name.includes("om")) return "om";
  if (name.includes("canada") || name.includes("ca")) return "ca";
  if (name.includes("russia") || name.includes("ru")) return "ru";
  if (name.includes("turkey") || name.includes("tr")) return "tr";
  if (name.includes("spain") || name.includes("es")) return "es";

  if (name.length === 2) return name;
  return "eg";
};

const FALLBACK_REVIEWS = [
  {
    "id": "9lXCaisxBqWwYRI3FQBO",
    "userName": "Louis Henri",
    "rating": 5,
    "comment": "Very easy to book through the website. The driver arrived on time, the car was clean and comfortable, and the whole experience was smooth and professional. Highly recommended!",
    "userCountry": "france",
    "userPhoto": null,
    "order": 10
  },
  {
    "id": "rGqwrG6UuBdbhazzAcec",
    "userName": "John David",
    "userPhoto": null,
    "rating": 5,
    "comment": "I feel very secure when using caretall's services. Your customer care team is very enthusiastic and the driver is always on time.",
    "userCountry": "London",
    "order": 0
  },
  {
    "id": "tVI7mmU4sRJvXeSvBYZc",
    "userPhoto": null,
    "userCountry": "United States",
    "order": 15,
    "userName": "Melisa Ozgur",
    "rating": 5,
    "comment": "Excellent\nExcellent service. Very reliable and comfortable transfers, with helpful drivers. We would book again and recommend."
  }
];

const Testimonials = () => {
  const { isAdmin, isEditor } = useAuth();
  const {
    reviews: fetchedReviews,
    siteSettings,
    globalLoading,
  } = useFirestore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const scrollRef = useRef(null);

  const sectionData = siteSettings?.["testimonials-section"];

  const handleDeleteSection = async () => {
    if (
      window.confirm("Are you sure you want to hide the Testimonials Section?")
    ) {
      try {
        await deleteTestimonialsSection();
      } catch {
        alert("Failed to hide section");
      }
    }
  };

  const actualReviews = (fetchedReviews.length === 0 && globalLoading) ? FALLBACK_REVIEWS : fetchedReviews;

  const testimonials = actualReviews
    .map((data) => ({
      id: data.id,
      name: data.userName || "Anonymous",
      location: data.userCountry ? `From ${data.userCountry}` : "From Egypt",
      countryCode: getCountryCode(data),
      image: data.userPhoto || null,
      rating: data.rating || 5,
      text: data.comment || "",
      order: typeof data.order === "number" ? data.order : 0,
      createdAt: data.createdAt,
    }))
    .sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      const aTime = a.createdAt?.seconds || 0;
      const bTime = b.createdAt?.seconds || 0;
      return bTime - aTime;
    });

  const handleMove = async (index, direction) => {
    const newIndex = direction === "left" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= testimonials.length) return;

    const items = [...testimonials];
    items.forEach((item, idx) => {
      if (item.order === undefined || item.order === 0) {
        item.order = idx * 10;
      }
    });

    const tempOrder = items[index].order;
    items[index].order = items[newIndex].order;
    items[newIndex].order = tempOrder;

    if (items[index].order === items[newIndex].order) {
      if (direction === "left") {
        items[index].order -= 5;
      } else {
        items[index].order += 5;
      }
    }

    try {
      const updatePromises = [
        updateDoc(doc(db, "reviews", items[index].id), {
          order: items[index].order,
        }),
        updateDoc(doc(db, "reviews", items[newIndex].id), {
          order: items[newIndex].order,
        }),
      ];
      await Promise.all(updatePromises);
    } catch (error) {
      console.error("Error updating review order:", error);
      alert("Failed to change order.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      try {
        await deleteDoc(doc(db, "reviews", id));
      } catch (error) {
        console.error("Error deleting review:", error);
        alert("Failed to delete review.");
      }
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount =
        window.innerWidth > 768 ? 504 : window.innerWidth * 0.85;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (sectionData?.isActive === false && !isAdmin && !isEditor)
    return null;

  if (testimonials.length === 0 && !isAdmin && !isEditor) return null;

  return (
    <section
      id="testimonials"
      className="py-20 bg-background2 overflow-hidden relative"
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <AdminControls
            onEdit={() => setIsEditModalOpen(true)}
            onDelete={handleDeleteSection}
          />
        </Suspense>
      )}

      {/* Decorative Quotation Marks */}

      <div className="absolute -top-3 md:right-10 right-3 text-[15rem] md:text-[20rem] font-serif text-blue-100/40 select-none pointer-events-none leading-none">
        ”
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          {/* Header Section */}
          <div className="text-left animate-in fade-in slide-in-from-left-5 duration-700">
            {sectionData?.badgeText !== "" && (
              <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-blue-50 rounded-full">
                {sectionData?.badgeText || "TESTIMONIALS"}
              </span>
            )}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground1 leading-tight">
              {sectionData?.heading || "What people say about us?"}
            </h2>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => scroll("left")}
              className="w-14 h-14 rounded-2xl bg-background1 border border-border1/50 flex items-center justify-center text-foreground1 hover:bg-main hover:text-white hover:border-main transition-all duration-300 shadow-sm"
              aria-label="Previous testimonials"
            >
              <HiChevronLeft className="text-2xl" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-14 h-14 rounded-2xl bg-background1 border border-border1/50 flex items-center justify-center text-foreground1 hover:bg-main hover:text-white hover:border-main transition-all duration-300 shadow-sm"
              aria-label="Next testimonials"
            >
              <HiChevronRight className="text-2xl" />
            </button>
          </div>
        </div>

        {/* Testimonials Slider Area */}
        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-3 md:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-8 px-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {testimonials.map((testimonial, idx) => (
              <div
                key={testimonial.id}
                className="shrink-0 w-[85vw] md:w-[480px] snap-center bg-background1 rounded-[1.5rem] p-5 md:p-6 shadow-md shadow-shadow flex flex-col gap-4 transition-all duration-300 border border-border1/50 relative overflow-hidden animate-in fade-in zoom-in-95 duration-500"
              >
                {(isAdmin || isEditor) && (
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
                    <button
                      onClick={() => handleMove(idx, "left")}
                      disabled={idx === 0}
                      className="p-1.5 bg-main/10 hover:bg-main text-main hover:text-white rounded-lg transition-all duration-300 cursor-pointer disabled:opacity-30 disabled:pointer-events-none hover:scale-110"
                      title="Move Left"
                    >
                      <HiChevronLeft className="text-sm" />
                    </button>
                    <button
                      onClick={() => handleMove(idx, "right")}
                      disabled={idx === testimonials.length - 1}
                      className="p-1.5 bg-main/10 hover:bg-main text-main hover:text-white rounded-lg transition-all duration-300 cursor-pointer disabled:opacity-30 disabled:pointer-events-none hover:scale-110"
                      title="Move Right"
                    >
                      <HiChevronRight className="text-sm" />
                    </button>
                    <button
                      onClick={() => handleDelete(testimonial.id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all duration-300 cursor-pointer shadow-lg hover:scale-110"
                      title="Delete Review"
                    >
                      <VscTrash className="text-sm" />
                    </button>
                  </div>
                )}

                {/* Rating */}
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-foreground1">
                    {testimonial.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-foreground2">stars</span>
                  <div className="flex text-yellow-400 ml-1">
                    {[...Array(5)].map((_, i) => (
                      <HiStar
                        key={i}
                        className={`text-base ${i < Math.floor(testimonial.rating) ? "text-yellow-400" : "text-gray-300"}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Text */}
                <p className="text-foreground1 italic leading-relaxed text-sm flex-1">
                  "{testimonial.text}"
                </p>

                {/* User Info (Image + Name + Location) */}
                <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border1/30">
                  <div className="w-12 h-12 shrink-0 relative overflow-hidden rounded-full bg-background2 flex items-center justify-center border border-border1/50">
                    <div className="absolute inset-0 flex items-center justify-center bg-main/5 text-main">
                      <HiUserCircle className="w-8 h-8 opacity-40" />
                    </div>
                    {testimonial.image && (
                      <img
                        src={testimonial.image}
                        alt={testimonial.name}
                        className="w-full h-full object-cover relative z-10"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-base font-bold text-foreground1 leading-none mb-1">
                      {testimonial.name}
                    </h4>
                    <div className="flex items-center gap-2">
                      <p className="text-foreground2 text-sm">
                        {testimonial.location}
                      </p>
                      <CountryFlag countryCode={testimonial.countryCode} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `,
        }}
      />

      {/* Admin Edit Modal */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <TestimonialsSectionEditModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            initialData={sectionData}
            onUpdate={() => {}} // Snapshot takes care of it
          />
        </Suspense>
      )}
    </section>
  );
};

export default Testimonials;
