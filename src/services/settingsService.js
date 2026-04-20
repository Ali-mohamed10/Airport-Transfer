import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../Firebase/firebase.config";

const SEO_DOC_PATH = "settings/seo";

/**
 * Fetch global SEO settings from Firestore
 */
export const getSEOSettings = async () => {
  try {
    const docRef = doc(db, "settings", "seo");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching SEO settings:", error);
    throw error;
  }
};

/**
 * Update global SEO settings in Firestore
 */
export const updateSEOSettings = async (data) => {
  try {
    const docRef = doc(db, "settings", "seo");
    await setDoc(
      docRef,
      {
        ...data,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error("Error updating SEO settings:", error);
    throw error;
  }
};

/**
 * Fetch legal page content (privacy_policy or terms_of_service)
 */
export const getLegalContent = async (type) => {
  try {
    const docRef = doc(db, "settings", type);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error(`Error fetching ${type}:`, error);
    throw error;
  }
};

/**
 * Update legal page content
 */
export const updateLegalContent = async (type, content) => {
  try {
    const docRef = doc(db, "settings", type);
    await setDoc(
      docRef,
      {
        content,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error(`Error updating ${type}:`, error);
    throw error;
  }
};

/**
 * Update the entire legal document including sections and header
 */
export const saveLegalDocument = async (type, data) => {
  try {
    const docRef = doc(db, "settings", type);
    await setDoc(
      docRef,
      {
        ...data,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error(`Error saving legal document ${type}:`, error);
    throw error;
  }
};
