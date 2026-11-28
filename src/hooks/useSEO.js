import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";

const DEFAULT_SEO = {
  title: "Airport Transfer | Professional Airport Pickup & Drop-off in Egypt",
  description: "Book your luxury airport transfer in Egypt. We cover all airports and governorates including Cairo, Hurghada, and Sharm El-Sheikh. Professional drivers and premium fleet.",
  keywords: "airport transfer, egypt taxi, cairo airport, hurghada transfer, sharm el sheikh, luxury travel",
};

export const useSEO = () => {
  const [seoData, setSeoData] = useState(() => {
    const cached = localStorage.getItem("seoCache");
    if (cached) return JSON.parse(cached);
    return DEFAULT_SEO;
  });

  useEffect(() => {
    const fetchSEO = async () => {
      try {
        const docRef = doc(db, "settings", "seo");
        const snapshot = await getDoc(docRef);
        const settings = snapshot.exists() ? snapshot.data() : null;
        
        const newSeo = {
          title: settings?.title || DEFAULT_SEO.title,
          description: settings?.description || DEFAULT_SEO.description,
          keywords: settings?.keywords || DEFAULT_SEO.keywords,
        };
        
        setSeoData(newSeo);
        try {
          localStorage.setItem("seoCache", JSON.stringify(newSeo));
        } catch { /* ignore quota errors */ }
        
      } catch (error) {
        console.error("Error applying SEO settings:", error);
      }
    };

    // Defer the fetch so it doesn't block the initial render
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(fetchSEO);
    } else {
      setTimeout(fetchSEO, 2000);
    }
  }, []);

  return seoData;
};
