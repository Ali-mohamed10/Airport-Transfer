import { useState, useEffect } from "react";
import { HashLink as Link } from "react-router-hash-link";
import Logo from "../components/Logo";
import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
  FaYoutube,
  FaSnapchatGhost,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { HiMapPin, HiPhone, HiEnvelope } from "react-icons/hi2";
import { HiOutlinePencilAlt } from "react-icons/hi";
import { scrollWithOffset } from "../utils/scrollUtils";
import { useAuth } from "../context/AuthContext";
import { getFooterData } from "../services/footerService";
import { lazy, Suspense } from "react";
const FooterEditModal = lazy(
  () => import("../components/admin/FooterEditModal"),
);
import AppDownloadButtons from "../components/AppDownloadButtons";
import CountryFlag from "../components/common/CountryFlag";
import visa from "../assets/imgs/footer/visa.svg";
import paypal from "../assets/imgs/footer/paypal.svg";
import paywithgoogle from "../assets/imgs/footer/paywithgoogle.svg";
import amex from "../assets/imgs/footer/amex.svg";
import applepay from "../assets/imgs/footer/applepay.svg";
import mc from "../assets/imgs/footer/mc.svg";
import diners from "../assets/imgs/footer/diners.svg";
import klarna from "../assets/imgs/footer/klarna.svg";

const Footer = () => {
  const { isAdmin, isEditor } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [footerData, setFooterData] = useState({
    description:
      "Premium airport transfer and car rental services across all 27 governorates in Egypt. Our professional fleet features modern Sedans, SUVs, and Vans for every occasion.",
    facebook: "https://www.facebook.com/share/1GHqenxD2W/",
    instagram: "https://www.instagram.com/vegyptchauffeur/",
    tiktok: "https://www.tiktok.com/@vegyptchauffeur?_r=1&_t=ZS-95B6xMy6hzI",
    whatsapp: "+447441441958",
    email: [
      { text: "reservations@egyptairporttransfers.com" },
      { text: "support@egyptairporttransfers.com" },
      { text: "accounts@egyptairporttransfers.com" },
    ],
    address: [{ text: "LONDON" }],
    phone: [{ text: "+44 7441441958" }, { text: "+20 01007747722" }],
    navigation: [
      { href: "/#home", name: "Home" },
      { href: "/#about", name: "About Us" },
      { href: "/#testimonials", name: "Testimonials" },
      { href: "/#contact", name: "Contact" },
    ],
    customSections: [
      {
        title: "Egypt Airports",
        items: [
          { name: "Cairo International Airport (CAI)" },
          { name: "Sharm El Sheikh International Airport (SSH)" },
          { name: "Hurghada International Airport (HRG)" },
          { name: "Luxor International Airport (LXR)" },
          { name: "Borg El Arab International Airport (HBE)" },
          { name: "Sphinx International Airport (SPX)" },
          { name: "Marsa Alam International Airport (RMF)" },
          { name: "Assiut International Airport (ATZ)" },
          { name: "Sohag International Airport (HMB)" },
          { name: "Taba International Airport (TCP)" },
          { name: "Abu Simbel Airport (ABS)" },
          { name: "Marsa Matruh International Airport (MUH)" },
          { name: "El Alamein International Airport (DBB)" },
          { name: "Port Said International Airport (PSD)" },
        ],
      },
      {
        title: "TOP-CITIES",
        items: [
          { name: "Cairo" },
          { name: "Giza" },
          { name: "Alexandria" },
          { name: "North Coast" },
          { name: "Siwa oasis" },
          { name: "Ain Sokhna" },
          { name: "El Gouna" },
          { name: "Hurghada" },
          { name: "Sahl Hasheesh Hurghada" },
          { name: "Makadi Hurghada" },
          { name: "Safaga" },
          { name: "Marsa Alam" },
          { name: "Luxor" },
          { name: "Aswan" },
          { name: "Sharm El Sheikh" },
          { name: "Dahab" },
          { name: "Port Said" },
          { name: "Ismailia" },
          { name: "Damietta" },
          { name: "Zagazig" },
        ],
      },
      {
        title: "Vehicles",
        items: [
          { name: "Luxury Mercedes Sprinter" },
          { name: "Mercedes E Class" },
          { name: "Mercedes E Class-NEW SHAPE " },
          { name: "Mercedes E Class-Premuim" },
          { name: "Mercedes S Class" },
          { name: "Mercedes V Class" },
          { name: "Premium Mercedes Sprinter" },
          { name: "Land Cruiser-NEW SHAPE" },
          { name: "Land Cruiser " },
          { name: "Range Rover Sport" },
          { name: "Range Rover Vogue" },
          { name: "Toyota Corolla" },
          { name: "Nissan Sentra" },
          { name: "Nissan Sunny" },
          { name: "BMW" },
          { name: "Toyota Hiac" },
        ],
      },
      {
        title: "Services",
        items: [
          { name: "Airport Transfers " },
          { name: "Bus Airport Transfer" },
          { name: "Meet & Greet" },
          { name: "VIPs Meet & Greet" },
          { name: "Fast Truck" },
          { name: "Chauffeur Service" },
          { name: "By The Hour " },
          { name: "Day Tour " },
          { name: "Cities Rides" },
          { name: "Events" },
          { name: "Wedding" },
          { name: "Kids" },
          { name: "Dinner Cruise" },
          { name: "Lunch Cruise " },
          { name: "Restaurants" },
        ],
      },
    ],
    bottomLinks: [
      { name: "Cancellation Policy 2026", href: "/cancellation" },
      { name: "Payment Policy", href: "/payment-policy" },
      { name: "Privacy Policy", href: "/privacy-policy" },
      { name: "Terms of services", href: "/terms-of-service" },
    ],
    copyright:
      "Copyright © 2026 V E G Y P T | USA | UAE | INDIA | LONDON | CANADA ® All Rights Reserved.",
  });
  const [loading, setLoading] = useState(false);

  const fetchFooterData = async () => {
    try {
      const data = await getFooterData();
      if (data) setFooterData(data);
    } catch (error) {
      console.error("Error fetching footer data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFooterData();
  }, []);

  if (loading || !footerData) {
    return (
      <footer className="bg-gray-900 dark:bg-black py-10 border-t border-border1/30 min-h-[300px]" />
    );
  }
  const paymentMethods = [
    { src: visa, alt: "Visa" },
    { src: mc, alt: "Mastercard" },
    { src: paypal, alt: "Paypal" },
    { src: paywithgoogle, alt: "Pay with Google" },
    { src: amex, alt: "Amex" },
    { src: applepay, alt: "Apple Pay" },
    { src: diners, alt: "Diners" },
    { src: klarna, alt: "Klarna" },
  ];

  return (
    <footer className="bg-gray-900 dark:bg-black py-10 border-t border-border1/30 relative">
      {/* Admin Edit Button */}
      {(isAdmin || isEditor) && (
        <button
          onClick={() => setIsEditModalOpen(true)}
          className="absolute top-4 right-4 p-3 bg-main text-white rounded-full shadow-xl hover:scale-110 transition-transform z-10 cursor-pointer flex items-center gap-2 font-bold"
        >
          <HiOutlinePencilAlt className="text-xl" />
          <span className="text-sm">Edit</span>
        </button>
      )}

      <div className="px-4 md:px-10 max-w-[1500px] mx-auto">
        <div className="flex flex-wrap md:justify-between mb-10 gap-6">
          {/* Logo & Info */}
          <div>
            <div className="mb-6">
              <Logo textColor="text-white" variant="dark" />
            </div>
            <p className="text-foreground2 text-sm md:text-base leading-relaxed max-w-sm mb-8">
              {footerData.description}
            </p>

            {/* Contact Details */}
            {/* Contact Details Grouped by Country */}
            <div className="space-y-6 text-sm md:text-base">
              {Array.from(
                new Set(
                  [
                    ...(Array.isArray(footerData.address)
                      ? footerData.address
                      : [footerData.address]),
                    ...(Array.isArray(footerData.phone)
                      ? footerData.phone
                      : [footerData.phone]),
                  ].map((item) =>
                    typeof item === "string" ? "" : item?.countryCode || "",
                  ),
                ),
              ).map((code) => {
                const countryAddresses = (
                  Array.isArray(footerData.address)
                    ? footerData.address
                    : [footerData.address]
                ).filter(
                  (addr) =>
                    (typeof addr === "string"
                      ? ""
                      : addr?.countryCode || "") === code,
                );
                const countryPhones = (
                  Array.isArray(footerData.phone)
                    ? footerData.phone
                    : [footerData.phone]
                ).filter(
                  (ph) =>
                    (typeof ph === "string" ? "" : ph?.countryCode || "") ===
                    code,
                );

                if (countryAddresses.length === 0 && countryPhones.length === 0)
                  return null;

                return (
                  <div key={code || "default"} className="space-y-2 mb-2">
                    {/* Addresses for this country */}
                    {countryAddresses.map((addr, idx) => {
                      const text = typeof addr === "string" ? addr : addr?.text;
                      const cCode =
                        typeof addr === "string" ? "" : addr?.countryCode;
                      return (
                        <div
                          key={`addr-${code}-${idx}`}
                          className="flex items-center gap-3 text-foreground2 hover:text-main transition-colors duration-300 font-medium"
                        >
                          <HiMapPin className="text-xl text-main shrink-0" />
                          <div className="flex items-center gap-2">
                            {cCode && <CountryFlag countryCode={cCode} />}
                            <span>{text}</span>
                          </div>
                        </div>
                      );
                    })}

                    {/* Phones for this country */}
                    {countryPhones.map((ph, idx) => {
                      const text = typeof ph === "string" ? ph : ph?.text;
                      const cCode =
                        typeof ph === "string" ? "" : ph?.countryCode;
                      return (
                        <a
                          key={`phone-${code}-${idx}`}
                          href={`tel:${text}`}
                          className="flex items-center gap-3 text-foreground2 hover:text-main transition-colors duration-300 font-medium"
                        >
                          <HiPhone className="text-xl text-main shrink-0" />
                          <div className="flex items-center gap-2">
                            {cCode && <CountryFlag countryCode={cCode} />}
                            <span style={{ direction: "ltr" }}>{text}</span>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                );
              })}

              {/* Emails - Rendered separately at the end */}
              <div className="flex flex-col gap-2">
                {(Array.isArray(footerData.email)
                  ? footerData.email
                  : [footerData.email]
                ).map((mail, idx) => {
                  const text = typeof mail === "string" ? mail : mail?.text;
                  return (
                    <div key={`mail-${idx}`}>
                      <a
                        href={`mailto:${text}`}
                        className="flex items-center word gap-3 text-foreground2 hover:text-main transition-colors duration-300 font-medium"
                      >
                        <HiEnvelope className="text-xl text-main shrink-0" />
                        <div className="flex items-center gap-2">
                          <span>{text}</span>
                        </div>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {/* App Download Buttons */}
          <div>
            <div>
              <h4 className="text-white font-bold text-lg mb-6 uppercase tracking-widest border-b-2 border-main/30 pb-2 inline-block">
                {footerData.appTitle || "Download Our App"}
              </h4>
            </div>
            <AppDownloadButtons className="gap-x-3 gap-y-6" variant="white" />
          </div>
          {/* Payment Methods */}
          <div>
            <div>
              <h4 className="text-white font-bold text-lg mb-4 uppercase tracking-widest border-b-2 border-main/30 pb-2 inline-block">
                {footerData.paymentTitle || "Payment Methods"}
              </h4>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {paymentMethods?.map((method, index) => (
                <img
                  key={index}
                  src={method.src}
                  alt={method.alt}
                  className="h-8"
                  loading="lazy"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-x-4 md:gap-x-8 gap-y-8 my-10 w-full">
            {/* Infrastructure: Airports & Governorates Side by Side */}
            {/* Quick Links */}
            <div className="flex flex-col gap-8">
              <div>
                <div>
                  <h4 className="text-white font-bold text-lg mb-4 uppercase tracking-widest border-b-2 border-main/30 pb-2 inline-block">
                    {footerData.exploreTitle || "Explore"}
                  </h4>
                </div>
                <ul className="space-y-4">
                  {footerData.navigation?.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.href}
                        scroll={scrollWithOffset}
                        className="text-white/80 hover:text-main text-sm font-medium hover:translate-x-1 inline-block transition-all duration-300"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                  {footerData.services?.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.href}
                        scroll={scrollWithOffset}
                        className="text-white/80 hover:text-main text-sm font-medium hover:translate-x-1 inline-block transition-all duration-300"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Custom Sections Added By Admin */}
            {footerData.customSections?.map((section, index) => (
              <div key={index}>
                <div>
                  <h4 className="text-white font-bold text-lg mb-4 uppercase tracking-widest border-b-2 border-main/30 pb-2 inline-block">
                    {section.title}
                  </h4>
                </div>
                <ul className="flex flex-col gap-y-1">
                  {section.items?.map((item, iIndex) => (
                    <li key={iIndex}>
                      {item.href ? (
                        <Link
                          to={item.href}
                          scroll={scrollWithOffset}
                          className="text-foreground2 hover:text-main text-sm font-medium hover:translate-x-1 inline-block transition-all duration-300"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <span className="text-foreground2 text-sm font-medium">
                          {item.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 border-t border-gray-700 flex flex-col items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <p className="text-foreground2 text-sm text-center">
              {footerData.copyright}
            </p>
          </div>

          {/* Social Links with Brand Colors - Solid Circle Style */}
          <div className="flex flex-wrap justify-center items-center gap-3 gap-y-6">
            <ul className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 md:mr-6">
              {footerData.bottomLinks && footerData.bottomLinks.length > 0 ? (
                footerData.bottomLinks.map((item, index) => (
                  <li key={index}>
                    {item.href ? (
                      <Link
                        to={item.href}
                        scroll={scrollWithOffset}
                        className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                      >
                        <span className="w-1 h-1 bg-main rounded-full" />
                        {item.name}
                      </Link>
                    ) : (
                      <div className="text-white text-sm flex items-center gap-2">
                        <span className="w-1 h-1 bg-main rounded-full" />
                        {item.name}
                      </div>
                    )}
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link
                      to="/privacy-policy"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/terms-of-service"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/cookies-policy"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      Cookies Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/refund-policy"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      Refund Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/faq"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      FAQ
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/legal-notice"
                      scroll={scrollWithOffset}
                      className="text-white hover:text-main text-sm transition-colors flex items-center gap-2"
                    >
                      <span className="w-1 h-1 bg-main rounded-full" />
                      Legal Notice
                    </Link>
                  </li>
                </>
              )}
            </ul>
            {/* TikTok */}
            <div className="flex flex-wrap gap-4">
              {footerData.tiktok && (
                <a
                  href={footerData.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaTiktok className="text-lg" />
                </a>
              )}

              {/* Snapchat */}
              {footerData.snapchat && (
                <a
                  href={footerData.snapchat}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Snapchat"
                  className="w-9 h-9 rounded-full bg-[#FFFC00] text-black flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaSnapchatGhost className="text-lg" />
                </a>
              )}

              {/* YouTube */}
              {footerData.youtube && (
                <a
                  href={footerData.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaYoutube className="text-lg" />
                </a>
              )}

              {/* Instagram - Gradient style */}
              {footerData.instagram && (
                <a
                  href={footerData.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-linear-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaInstagram className="text-lg" />
                </a>
              )}

              {/* Twitter / X */}
              {footerData.twitter && (
                <a
                  href={footerData.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaXTwitter className="text-lg" />
                </a>
              )}

              {/* WhatsApp */}
              <a
                href={`https://wa.me/${footerData.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
              >
                <FaWhatsapp className="text-lg" />
              </a>

              {/* Facebook */}
              {footerData.facebook && (
                <a
                  href={footerData.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-md"
                >
                  <FaFacebook className="text-lg" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Edit Modal */}
      {(isAdmin || isEditor) && (
        <Suspense fallback={null}>
          <FooterEditModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            initialData={footerData}
            onUpdate={fetchFooterData}
          />
        </Suspense>
      )}
    </footer>
  );
};

export default Footer;
