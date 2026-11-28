import { db } from "../config/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  doc,
  updateDoc
} from "firebase/firestore";

/**
 * Generates a unique booking ID in the format: APT-YYYYMMDD-XXXX
 */
export const generateBookingId = () => {
  const date = new Date();
  const dateStr = date.toISOString().split("T")[0].replace(/-/g, "");
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `APT-${dateStr}-${randomStr}`;
};

/**
 * Saves or updates a booking in Firestore after payment confirmation
 */
export const saveBooking = async (bookingData) => {
  try {
    // Check if the booking already exists
    const q = query(
      collection(db, "bookings"),
      where("bookingId", "==", bookingData.bookingId)
    );
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      // Document exists, update it
      const existingDocId = querySnapshot.docs[0].id;
      const docRef = doc(db, "bookings", existingDocId);
      await updateDoc(docRef, {
        ...bookingData,
        paymentStatus: "paid",
        updatedAt: serverTimestamp(),
      });
      console.log("Booking updated with ID: ", existingDocId);
      return existingDocId;
    } else {
      // Document doesn't exist, create a new one
      const docRef = await addDoc(collection(db, "bookings"), {
        ...bookingData,
        createdAt: serverTimestamp(),
        paymentStatus: "paid",
        paymentGateway: "paytabs",
      });
      console.log("Booking saved with ID: ", docRef.id);
      return docRef.id;
    }
  } catch (error) {
    console.error("Error saving booking: ", error);
    throw error;
  }
};

/**
 * Fetches booking details from Firestore by its unique bookingId
 */
export const getBookingById = async (bookingId) => {
  try {
    const q = query(
      collection(db, "bookings"),
      where("bookingId", "==", bookingId),
    );
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    // Assuming bookingIds are unique, return the first matching doc
    return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
  } catch (error) {
    console.error("Error fetching booking by ID: ", error);
    throw error;
  }
};
