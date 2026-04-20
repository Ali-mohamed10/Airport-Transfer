import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc } from "firebase/firestore";

const NAV_DOC_ID = "navbarLinks";
const CONFIG_COLLECTION = "adminSettings";

export const getNavLinks = async () => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, NAV_DOC_ID);
    const docSnap = await getDoc(docRef);
    
    const defaultLinks = [
      { id: "home", name: "Home", href: "/", icon: "HiHome" },
      { id: "why-choose-us", name: "Why choose us", href: "/#why-choose-us", icon: "HiShieldCheck" },
      { id: "about", name: "About Us", href: "/#about", icon: "HiInformationCircle" },
      { id: "contact", name: "Contact Us", href: "/#contact", icon: "HiChatBubbleLeftRight" },
    ];

    if (docSnap.exists()) {
      return docSnap.data().links || defaultLinks;
    }
    return defaultLinks;
  } catch (error) {
    console.error("Error fetching nav links:", error);
    throw error;
  }
};

export const updateNavLinks = async (links) => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, NAV_DOC_ID);
    await setDoc(docRef, { links, updatedAt: new Date() });
  } catch (error) {
    console.error("Error updating nav links:", error);
    throw error;
  }
};
