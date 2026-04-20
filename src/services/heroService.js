import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const HERO_DOC_ID = "main-hero";
const HERO_COLLECTION = "heroSection";

export const getHeroData = async () => {
  try {
    const docRef = doc(db, HERO_COLLECTION, HERO_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching hero data:", error);
    throw error;
  }
};

export const updateHeroData = async (data) => {
  try {
    const docRef = doc(db, HERO_COLLECTION, HERO_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating hero data:", error);
    throw error;
  }
};

export const deleteHeroSection = async () => {
  try {
    const docRef = doc(db, HERO_COLLECTION, HERO_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting hero section:", error);
    throw error;
  }
};
