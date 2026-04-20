import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const CONTACT_DOC_ID = "main-contact";
const CONTACT_COLLECTION = "siteSettings";

export const getContactData = async () => {
  try {
    const docRef = doc(db, CONTACT_COLLECTION, CONTACT_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching contact data:", error);
    throw error;
  }
};

export const updateContactData = async (data) => {
  try {
    const docRef = doc(db, CONTACT_COLLECTION, CONTACT_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating contact data:", error);
    throw error;
  }
};

export const deleteContactSection = async () => {
  try {
    const docRef = doc(db, CONTACT_COLLECTION, CONTACT_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting contact section:", error);
    throw error;
  }
};
