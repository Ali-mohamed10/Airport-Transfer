import { useState, useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { getFooterData } from "../services/footerService";

const WhatsAppButton = () => {
  const [whatsappNumber, setWhatsappNumber] = useState("447441441958");

  useEffect(() => {
    const fetchWhatsapp = async () => {
      try {
        const data = await getFooterData();
        if (data && data.whatsapp) {
          setWhatsappNumber(data.whatsapp);
        }
      } catch (error) {
        console.error("Error fetching WhatsApp number:", error);
      }
    };
    fetchWhatsapp();
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14">
      {/* Pulsing background ring */}
      <div className="absolute inset-0 bg-[#25D366] rounded-full animate-ping opacity-75"></div>
      
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        onClick={() => {
          if (typeof window !== "undefined" && window.gtag) {
            window.gtag("event", "click_whatsapp", {
              event_category: "engagement",
              event_label: "WhatsApp Button",
            });
          }
        }}
        className="relative bg-[#25D366] text-white w-14 h-14 rounded-full shadow-lg hover:scale-110 hover:shadow-2xl transition-all duration-300 flex items-center justify-center"
        style={{ boxShadow: "0 4px 14px 0 rgba(37, 211, 102, 0.39)" }}
      >
        <FaWhatsapp className="text-3xl" />
      </a>
    </div>
  );
};

export default WhatsAppButton;
