import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../Firebase/firebase.config";

const DOC_ID = "vehiclesSection";
const COLLECTION = "sectionsMeta";

export const getVehiclesSectionData = async () => {
  try {
    const docRef = doc(db, COLLECTION, DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching vehicles section data:", error);
    throw error;
  }
};

export const updateVehiclesSectionData = async (data) => {
  try {
    const docRef = doc(db, COLLECTION, DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating vehicles section data:", error);
    throw error;
  }
};

export const deleteVehiclesSection = async () => {
  try {
    const docRef = doc(db, COLLECTION, DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error hiding vehicles section:", error);
    throw error;
  }
};
