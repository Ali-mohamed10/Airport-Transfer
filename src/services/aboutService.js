import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const ABOUT_DOC_ID = "aboutSection";
const SITE_CONTENT_COLLECTION = "siteContent";

export const getAboutData = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, ABOUT_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching about data:", error);
    throw error;
  }
};

export const updateAboutData = async (data) => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, ABOUT_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating about data:", error);
    throw error;
  }
};

export const deleteAboutSection = async () => {
  try {
    const docRef = doc(db, SITE_CONTENT_COLLECTION, ABOUT_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting about section:", error);
    throw error;
  }
};
