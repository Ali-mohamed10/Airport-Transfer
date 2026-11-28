import { db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

const SETTINGS_DOC_ID = "bookingFormLabels";
const CONFIG_COLLECTION = "adminSettings";

export const getBookingLabels = async () => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);
    
    const defaultLabels = {
      pickupLocation: "Pick-up location",
      dropoffLocation: "Drop-off location",
      pickupDate: "Pickup Date",
      pickupTime: "Pickup Time",
      addReturn: "Add Return Trip?",
      returnDate: "Return Date",
      returnTime: "Return Time",
      flightNumber: "Flight Number",
      people: "People",
      luggage: "Luggage (Bags)",
      extraWaiting: "Extra Waiting Time",
      notes: "Additional Notes (Optional)",
      submitButton: "Search Available Vehicles",
      clearButton: "Clear Form",
      allowedPickupGovernorates: []
    };

    if (docSnap.exists()) {
      return { ...defaultLabels, ...docSnap.data() };
    }
    return defaultLabels;
  } catch (error) {
    console.error("Error fetching booking labels:", error);
    throw error;
  }
};

export const updateBookingLabels = async (labels) => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, SETTINGS_DOC_ID);
    await setDoc(docRef, { ...labels, updatedAt: new Date() });
  } catch (error) {
    console.error("Error updating booking labels:", error);
    throw error;
  }
};
