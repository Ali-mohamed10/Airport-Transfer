import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiStar, HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  limit,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../Firebase/firebase.config";
import { useAuth } from "../context/AuthContext";
import { HiUserCircle } from "react-icons/hi";
import { VscTrash } from "react-icons/vsc";
import CountryFlag from "../components/common/CountryFlag";

// Import images (as fallback)
import photo1 from "../assets/imgs/what people say/photo1.webp";

const Testimonials = () => {
  const { isAdmin } = useAuth();
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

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

  useEffect(() => {
    const q = query(
      collection(db, "reviews"),
      where("status", "==", "approved"),
      orderBy("createdAt", "desc"),
      limit(10),
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const testimonialsPromises = snapshot.docs.map(async (reviewDoc) => {
        const data = reviewDoc.data();
        let currentPhoto = data.userPhoto || photo1;

        if (data.userId) {
          try {
            const userRef = doc(db, "users", data.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists() && userSnap.data().profileImageBase64) {
              currentPhoto = userSnap.data().profileImageBase64;
            }
          } catch (error) {
            console.error("Error fetching latest user photo:", error);
          }
        }

        return {
          id: reviewDoc.id,
          name: data.userName || "Anonymous",
          location: data.userCountry
            ? `From ${data.userCountry}`
            : "From Egypt",
          countryCode: data.userCountryCode || "eg", // Store ISO2 code if available
          image: currentPhoto,
          rating: data.rating || 5,
          text: data.comment || "",
        };
      });

      const testimonialsData = await Promise.all(testimonialsPromises);
      setTestimonials(testimonialsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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

  if (loading) {
    return (
      <section id="testimonials" className="py-20 bg-background2">
        <div className="container mx-auto px-4 text-center">
          <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="py-20 bg-background2 overflow-hidden relative"
    >
      {/* Decorative Quotation Marks */}

      <div className="absolute -top-3 md:right-10 right-3 text-[15rem] md:text-[20rem] font-serif text-blue-100/40 select-none pointer-events-none leading-none">
        ”
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-left"
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-blue-50 rounded-full">
              TESTIMONIALS
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground1 leading-tight">
              What people say about us?
            </h2>
          </motion.div>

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
            className="flex gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-8 px-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {testimonials.map((testimonial) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="shrink-0 w-[60vw] md:w-[480px] snap-center bg-background1 rounded-[2rem] p-5 md:p-6 shadow-md shadow-shadow flex flex-col md:flex-row gap-6 transition-all duration-300 border border-border1/50 relative"
              >
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(testimonial.id)}
                    className="absolute top-6 right-6 p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all duration-300 z-20 cursor-pointer shadow-lg hover:scale-110"
                    title="Delete Review"
                  >
                    <VscTrash className="text-xl" />
                  </button>
                )}
                {/* Left: Image */}
                <div className="w-full md:w-30 h-38 md:h-auto shrink-0 relative overflow-hidden rounded-2xl bg-background2 flex items-center justify-center">
                  {(testimonial.image &&
                    typeof testimonial.image === "string" &&
                    testimonial.image.startsWith("http")) ||
                  testimonial.image?.startsWith("data:image") ? (
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-main/5 text-main">
                      <HiUserCircle className="text-[12rem] opacity-20" />
                    </div>
                  )}
                </div>

                {/* Right: Content */}
                <div className="flex flex-col justify-center flex-1 text-left">
                  <div className="flex items-center gap-2 mb-3">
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

                  <p className="text-foreground1 italic text-base mb-6 leading-relaxed line-clamp-4">
                    "{testimonial.text}"
                  </p>

                  <div>
                    <h4 className="text-lg font-bold text-foreground1">
                      {testimonial.name}
                    </h4>
                    <div className="flex items-center gap-2">
                      <p className="text-foreground2 text-sm uppercase tracking-wide">
                        {testimonial.location}
                      </p>
                      <CountryFlag countryCode={testimonial.countryCode} />
                    </div>
                  </div>
                </div>
              </motion.div>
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
    </section>
  );
};

export default Testimonials;
