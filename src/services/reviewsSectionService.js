import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const REVIEWS_SECTION_DOC_ID = "reviews-section";
const SETTINGS_COLLECTION = "siteSettings";

export const getReviewsSectionData = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, REVIEWS_SECTION_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching reviews section data:", error);
    throw error;
  }
};

export const updateReviewsSectionData = async (data) => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, REVIEWS_SECTION_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating reviews section data:", error);
    throw error;
  }
};

export const deleteReviewsSection = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, REVIEWS_SECTION_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting reviews section:", error);
    throw error;
  }
};
