import React, { useState } from "react";
import { HiPhone, HiEnvelope, HiChatBubbleLeftRight } from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import {
  deleteContactSection,
} from "../services/contactService";
import AdminControls from "../components/admin/AdminControls";
import ContactEditModal from "../components/admin/ContactEditModal";

import { useFirestore } from "../context/FirestoreContext";

const Contact = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { siteSettings } = useFirestore();

  // Section Data
  const contactData = siteSettings?.["main-contact"];

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to hide the Contact Section?")) {
      try {
        await deleteContactSection();
      } catch {
        alert("Failed to delete section");
      }
    }
  };

  // If admin explicitly deactivated the section, hide it (but only after data loaded)
  if (contactData?.isActive === false && !isAdmin && !isEditor) return null;

  const contactInfo = [
    {
      id: 1,
      title: "Phone Number (UK)",
      value: "+44 7441441958",
      link: `tel:+447441441958`,
      icon: <HiPhone className="text-2xl" />,
      bg: "bg-blue-50",
      accent: "text-blue-600",
    },
    {
      id: 1.5,
      title: "Phone Number (EG)",
      value: contactData?.phone || "+20 01007747722",
      link: `tel:${(contactData?.phone || "01007747722").replace(/\s/g, "")}`,
      icon: <HiPhone className="text-2xl" />,
      bg: "bg-blue-50",
      accent: "text-blue-600",
    },
    {
      id: 2,
      title: "WhatsApp",
      value: contactData?.whatsapp || "+44 7441441958",
      link: `https://wa.me/${(contactData?.whatsapp || "447441441958").replace(/\s/g, "").replace(/\+/g, "")}`,
      icon: <FaWhatsapp className="text-2xl" />,
      bg: "bg-emerald-50",
      accent: "text-emerald-600",
    },
    {
      id: 3,
      title: "Email Address",
      value: contactData?.email || "support@egyptairporttransfers.com",
      link: `mailto:${contactData?.email || "support@egyptairporttransfers.com"}`,
      icon: <HiEnvelope className="text-2xl" />,
      bg: "bg-orange-50",
      accent: "text-orange-600",
    },
  ];

  return (
    <section
      id="contact"
      className="relative py-20 bg-background2 overflow-hidden"
    >
      {/* Admin Controls */}
      {(isAdmin || isEditor) && (
        <AdminControls
          onEdit={() => setIsEditModalOpen(true)}
          onDelete={handleDelete}
        />
      )}

      <div className="container mx-auto px-4">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-16">
          {contactData?.title !== "" && (
            <span
              className="px-6 py-2 mb-6 text-sm font-bold tracking-widest text-main uppercase bg-main/10 rounded-full border border-main/20 animate-in fade-in slide-in-from-top-2 duration-500"
            >
              {contactData?.title || "Contact Us"}
            </span>
          )}
          <h2
            className="text-3xl md:text-4xl font-bold text-foreground1 mb-8 leading-[1.1] animate-in fade-in slide-in-from-bottom-5 duration-700"
          >
            {contactData?.heading ||
              "Have any questions? We're here to help you 24/7"}
          </h2>
          <p
            className="text-foreground2 max-w-2xl text-lg md:text-xl leading-relaxed animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100"
          >
            {contactData?.description ||
              "Our team is ready to answer all your inquiries and bookings around the clock. Choose the way you prefer to reach us."}
          </p>
        </div>

        {/* Contact Cards */}
        <div className="flex flex-wrap md:justify-center items-center gap-6 max-w-5xl mx-auto">
          {contactInfo.map((info, index) => (
            <a
              key={info.id}
              href={info.link}
              target={info.id === 2 ? "_blank" : undefined}
              rel={info.id === 2 ? "noopener noreferrer" : undefined}
              className="group relative w-full md:w-auto bg-background1 p-6 px-3 rounded-3xl shadow-md shadow-gray-500 flex items-center gap-5 transition-all duration-400 border border-border1/50 hover:border-main/30 overflow-hidden hover:-translate-y-2 animate-in fade-in zoom-in-95 duration-500"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Glassy Background Overlay */}
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-400" />

              {/* Icon Container - Smaller & Compact */}
              <div
                className={`w-14 h-14 shrink-0 rounded-2xl ${info.bg} ${info.accent} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-400 relative z-10`}
              >
                {/* Clone icon with smaller size */}
                {React.cloneElement(info.icon, { className: "text-xl" })}

                {/* Subtle Indicator */}
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full ${info.accent.replace("text", "bg")} opacity-75`}
                  ></span>
                  <span
                    className={`relative inline-flex rounded-full h-2.5 w-2.5 ${info.accent.replace("text", "bg")}`}
                  ></span>
                </span>
              </div>

              {/* Info Text - Compact & Aligned */}
              <div className="flex flex-col text-left relative z-10">
                <h3 className="text-sm font-bold text-foreground2 uppercase tracking-wider mb-0.5 group-hover:text-main transition-colors duration-300">
                  {info.title}
                </h3>
                <p
                  className="text-sm md:text-lg font-bold text-foreground1 leading-tight"
                  style={{ direction: "ltr", wordBreak: "break-word" }}
                >
                  {info.value}
                </p>
              </div>

              {/* Hover Arrow Indicator */}
              <div className="hidden md:block ms-auto opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-400 text-main relative z-10">
                <HiChatBubbleLeftRight className="text-lg" />
              </div>

              {/* Subtle Decorative element */}
              <div
                className={`absolute -bottom-4 -right-4 w-16 h-16 ${info.bg} rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-500`}
              />
            </a>
          ))}
        </div>
      </div>

      {/* Admin Edit Modal */}
      <ContactEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={contactData}
        onUpdate={() => { }} // Snapshot takes care of it
      />

      {/* CSS for LTR text if needed */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .dir-ltr {
          direction: ltr !important;
          unicode-bidi: plaintext;
        }
      `,
        }}
      />
    </section>
  );
};

export default Contact;
