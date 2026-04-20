import { useEffect } from "react";
import { getSEOSettings } from "../services/settingsService";

const DEFAULT_SEO = {
  title: "Airport Transfer | Professional Airport Pickup & Drop-off in Egypt",
  description: "Book your luxury airport transfer in Egypt. We cover all airports and governorates including Cairo, Hurghada, and Sharm El-Sheikh. Professional drivers and premium fleet.",
  keywords: "airport transfer, egypt taxi, cairo airport, hurghada transfer, sharm el sheikh, luxury travel",
};

export const useSEO = () => {
  useEffect(() => {
    const applySEO = async () => {
      try {
        const settings = await getSEOSettings();
        
        const title = settings?.title || DEFAULT_SEO.title;
        const description = settings?.description || DEFAULT_SEO.description;
        const keywords = settings?.keywords || DEFAULT_SEO.keywords;

        // Apply Page Title
        document.title = title;

        // Apply Meta Description
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.name = "description";
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute("content", description);

        // Apply Keywords
        let metaKeywords = document.querySelector('meta[name="keywords"]');
        if (!metaKeywords) {
          metaKeywords = document.createElement('meta');
          metaKeywords.name = "keywords";
          document.head.appendChild(metaKeywords);
        }
        metaKeywords.setAttribute("content", keywords);
        
      } catch (error) {
        console.error("Error applying SEO settings:", error);
        // Fallback to static defaults if Firestore fails
        document.title = DEFAULT_SEO.title;
      }
    };

    applySEO();
  }, []);
};
