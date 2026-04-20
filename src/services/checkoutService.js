import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc } from "firebase/firestore";

const SETTINGS_DOC_ID = "policies";
const COLLECTION_NAME = "checkout_settings";

export const getCheckoutSettings = async () => {
  try {
    const docRef = doc(db, COLLECTION_NAME, SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      // Default data if none exists
      const defaultData = {
        cancellationPolicy: "Free cancellation up to 24 hours before your scheduled pickup time. Full refund guaranteed.",
        includedInPrice: [
          "All-inclusive price (Fuels, Tolls, Taxes)",
          "Meet & Greet service with name sign",
          "60 minutes free waiting time for Airport pickups",
          "Professional & Licensed driver",
          "Clean & Sanitized vehicle"
        ]
      };
      await setDoc(docRef, defaultData);
      return defaultData;
    }
  } catch (error) {
    console.error("Error fetching checkout settings:", error);
    throw error;
  }
};

export const updateCheckoutSettings = async (data) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, SETTINGS_DOC_ID);
    await setDoc(docRef, data, { merge: true });
  } catch (error) {
    console.error("Error updating checkout settings:", error);
    throw error;
  }
};
