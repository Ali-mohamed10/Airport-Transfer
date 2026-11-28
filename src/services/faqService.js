import { db } from "../config/firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const FAQ_DOC_ID = "faq-section";
const FAQ_COLLECTION = "siteSettings";

export const getFAQData = async () => {
  try {
    const docRef = doc(db, FAQ_COLLECTION, FAQ_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching FAQ data:", error);
    throw error;
  }
};

export const updateFAQData = async (data) => {
  try {
    const docRef = doc(db, FAQ_COLLECTION, FAQ_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating FAQ data:", error);
    throw error;
  }
};

export const deleteFAQSection = async () => {
  try {
    const docRef = doc(db, FAQ_COLLECTION, FAQ_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting FAQ section:", error);
    throw error;
  }
};
