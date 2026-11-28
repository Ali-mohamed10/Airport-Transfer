import { db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const FOOTER_DOC_ID = "footer_settings";

export const getFooterData = async () => {
  try {
    const docRef = doc(db, "settings", FOOTER_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      // Default data if none exists
      return {
        description:
          "Premium airport transfer and car rental services across all 27 governorates in Egypt. Our professional fleet features modern Sedans, SUVs, and Vans for every occasion.",
        address: "Cairo, Egypt",
        phone: "+20 010 07747722",
        email: "reservations@egyptairporttransfers.com",
        whatsapp: "201007747722",
        facebook: "#",
        instagram: "#",
        tiktok: "",
        snapchat: "",
        youtube: "",
        twitter: "",
        navigation: [
          { name: "Home", href: "/#home" },
          { name: "About Us", href: "/#about" },
          { name: "Testimonials", href: "/#testimonials" },
          { name: "Contact Us", href: "/#contact" },
        ],
        services: [{ name: "Why choose us", href: "/#why-choose-us" }],
        airports: [
          { name: "Cairo International" },
          { name: "Borg El Arab" },
          { name: "Hurghada Airport" },
          { name: "Sharm El Sheikh" },
          { name: "Almaza Airport" },
        ],
        governorates: [
          { name: "Cairo" },
          { name: "Giza" },
          { name: "Alexandria" },
          { name: "Dakahlia" },
          { name: "Suez" },
        ],
        bottomLinks: [
          { name: "Privacy Policy", href: "/privacy-policy" },
          { name: "Terms of Service", href: "/terms-of-service" },
          { name: "Cookies Policy", href: "/cookies-policy" },
          { name: "Refund Policy", href: "/refund-policy" },
          { name: "FAQ", href: "/faq" },
          { name: "Legal Notice", href: "/legal-notice" },
        ],
        copyright: "Rentcars. All Rights Reserved.",
      };
    }
  } catch (error) {
    console.error("Error fetching footer data:", error);
    throw error;
  }
};

export const updateFooterData = async (data) => {
  try {
    const docRef = doc(db, "settings", FOOTER_DOC_ID);
    await setDoc(docRef, data, { merge: true });
  } catch (error) {
    console.error("Error updating footer data:", error);
    throw error;
  }
};
