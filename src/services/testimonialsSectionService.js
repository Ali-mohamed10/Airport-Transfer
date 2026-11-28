import { db } from "../config/firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const TESTIMONIALS_SECTION_DOC_ID = "testimonials-section";
const SETTINGS_COLLECTION = "siteSettings";

export const getTestimonialsSectionData = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, TESTIMONIALS_SECTION_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching testimonials section data:", error);
    throw error;
  }
};

export const updateTestimonialsSectionData = async (data) => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, TESTIMONIALS_SECTION_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating testimonials section data:", error);
    throw error;
  }
};

export const deleteTestimonialsSection = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, TESTIMONIALS_SECTION_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting testimonials section:", error);
    throw error;
  }
};
