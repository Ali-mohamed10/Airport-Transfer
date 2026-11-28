import { useState, useEffect } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";
import { deleteFAQSection } from "../services/faqService";
import AdminControls from "../components/admin/AdminControls";
import FAQEditModal from "../components/admin/FAQEditModal";
import { Helmet } from "react-helmet-async";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "../config/firebase";

const FAQ = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);

  const [sectionData, setSectionData] = useState({
    title: "FAQ",
    heading: "Frequently Asked Questions",
    description:
      "Find answers to the most common questions about our airport transfer and private car services in Egypt.",
    isActive: true,
    faqs: [
      {
        question: "How much does an airport transfer from Cairo Airport cost?",
        answer:
          "The cost depends on the vehicle type and your exact destination in Cairo or Giza. You can see the exact price by entering your details in our booking form above.",
      },
      {
        question:
          "Do you offer services from Hurghada or Sharm El-Sheikh airports?",
        answer:
          "Yes, we cover all 27 governorates in Egypt, including major tourist destinations like Hurghada, Sharm El-Sheikh, Luxor, and Aswan.",
      },
      {
        question:
          "Can I book a transfer for late night or early morning flights?",
        answer:
          "Absolutely! Our services operate 24/7. You can schedule a pickup or drop-off at any time of the day or night.",
      },
      {
        question: "Are your drivers professional and licensed?",
        answer:
          "Yes, all our drivers are highly trained, fully licensed, and experienced in navigating Egyptian roads to ensure a safe and comfortable journey.",
      },
      {
        question: "What types of vehicles do you offer?",
        answer:
          "We offer a diverse fleet ranging from comfortable sedans for solo travelers or couples, to spacious vans and minibuses for larger groups and families.",
      },
    ],
  });

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "siteSettings", "faq-section"),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.faqs && data.faqs.length > 0) {
            setSectionData(data);
          } else {
            // merge only if there are no faqs in db to prevent empty faqs array from wiping out defaults
            setSectionData((prev) => ({ ...prev, ...data, faqs: prev.faqs }));
          }
        }
      },
      (error) => {
        console.error("Error fetching FAQ data:", error);
      },
    );

    return () => unsub();
  }, []);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the FAQ Section?")) {
      try {
        await deleteFAQSection();
      } catch {
        alert("Failed to hide section");
      }
    }
  };

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };


  if (sectionData?.isActive === false && !isAdmin && !isEditor) return null;

  return (
    <section id="faq" className="relative py-20 bg-background1 overflow-hidden">
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      {/* FAQ Schema Injection (JSON-LD only — no meta tag override) */}
      {sectionData?.faqs?.length > 0 && (
        <Helmet>
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": sectionData.faqs.map((item) => ({
                "@type": "Question",
                "name": item.question,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": item.answer,
                },
              })),
            })}
          </script>
        </Helmet>
      )}

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-5 duration-700">
            {sectionData?.title !== "" && (
              <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-wider text-main uppercase bg-main/10 rounded-full">
                {sectionData?.title || "FAQ"}
              </span>
            )}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground1 mb-6 leading-tight">
              {sectionData?.heading || "Frequently Asked Questions"}
            </h2>
            <p className="text-foreground2 text-lg leading-relaxed max-w-2xl">
              {sectionData?.description ||
                "Find answers to the most common questions about our airport transfer and private car services in Egypt."}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {sectionData.faqs.map((faq, index) => (
            <div
              key={index}
              className={`border rounded-2xl transition-all duration-300 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-500 ${
                openIndex === index
                  ? "border-main bg-background2 shadow-md"
                  : "border-border1 bg-background1 hover:border-main/50"
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <button
                onClick={() => toggleAccordion(index)}
                className="w-full flex items-center justify-between p-5 md:p-6 text-left cursor-pointer focus:outline-none"
              >
                <span
                  className={`md:text-lg font-bold transition-colors ${openIndex === index ? "text-main" : "text-foreground1"}`}
                >
                  {faq.question}
                </span>
                <span
                  className={`shrink-0 ml-4 p-2 rounded-full transition-transform duration-300 ${openIndex === index ? "bg-main text-white rotate-180" : "bg-background2 text-foreground2"}`}
                >
                  <HiChevronDown className="text-xl" />
                </span>
              </button>

              <div
                className={`transition-all duration-300 ease-in-out ${openIndex === index ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
              >
                <div className="p-5 md:p-6 pt-0 text-sm md:text-base text-foreground2 leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Admin Edit Modal */}
      <FAQEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={sectionData}
        onUpdate={() => {}} // Local state updated via onSnapshot
      />
    </section>
  );
};

export default FAQ;
