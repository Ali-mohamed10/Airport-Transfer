import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const HOW_IT_WORKS_DOC_ID = "howItWorksSection";
const SITE_CONTENT_COLLECTION = "siteContent";

export const getHowItWorksData = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, HOW_IT_WORKS_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching How It Works data:", error);
    throw error;
  }
};

export const updateHowItWorksData = async (data) => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, HOW_IT_WORKS_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating How It Works data:", error);
    throw error;
  }
};

export const deleteHowItWorksSection = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, HOW_IT_WORKS_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting How It Works section:", error);
    throw error;
  }
};
