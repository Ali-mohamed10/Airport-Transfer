import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const WHY_CHOOSE_US_DOC_ID = "whyChooseUsSection";
const SITE_CONTENT_COLLECTION = "siteContent";

export const getWhyChooseUsData = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, WHY_CHOOSE_US_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching Why Choose Us data:", error);
    throw error;
  }
};

export const updateWhyChooseUsData = async (data) => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, WHY_CHOOSE_US_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating Why Choose Us data:", error);
    throw error;
  }
};

export const deleteWhyChooseUsSection = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, WHY_CHOOSE_US_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting Why Choose Us section:", error);
    throw error;
  }
};
