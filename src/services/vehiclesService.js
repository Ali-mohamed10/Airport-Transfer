import { db } from "../config/firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";

export const getVehicleById = async (id) => {
  try {
    const docRef = doc(db, "vehicleTypes", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching vehicle:", error);
    throw error;
  }
};

// Helper to generate clean URL slug
const toSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const getVehicleBySlug = async (slug) => {
  try {
    const querySnapshot = await getDocs(collection(db, "vehicleTypes"));
    let matchedVehicle = null;
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.name) {
        const vehicleSlug = toSlug(data.name);
        if (vehicleSlug === slug) {
          matchedVehicle = { id: doc.id, ...data };
        }
      }
    });
    return matchedVehicle;
  } catch (error) {
    console.error("Error fetching vehicle by slug:", error);
    throw error;
  }
};
