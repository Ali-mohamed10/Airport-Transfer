import { db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const NAV_DOC_ID = "navbarLinks";
const CONFIG_COLLECTION = "adminSettings";

export const DEFAULT_NAV_LINKS = [
  { id: "home", name: "Home", href: "/", icon: "HiHome" },
  { id: "nav_1781350425604", name: "Popular Transfers", href: "/popular-transfers", icon: "HiMiniStar" },
  { id: "nav_1775781035147", name: "Offers", href: "/offers", icon: "HiCurrencyDollar" },
  // { id: "meet-and-greet", name: "Meet & Greet", href: "/meet-&-greet", icon: "FaRegFaceGrinStars" },
  { id: "book-now", name: "Book Now", href: "/#booking", icon: "HiLink" },
  { id: "nav_1776450675116", name: "Vehicles", href: "/#vehicles", icon: "FaCarRear" },
  { id: "about", name: "About Us", href: "/#about", icon: "HiInformationCircle" },
  { id: "contact", name: "Contact Us", href: "/#contact", icon: "HiChatBubbleLeftRight" },
];

export const getNavLinks = async () => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, NAV_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const links = docSnap.data().links;
      // Only use Firestore data if it's a valid non-empty array
      if (Array.isArray(links) && links.length > 0) {
        return links;
      }
    }
    return DEFAULT_NAV_LINKS;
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
