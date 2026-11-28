import {
  collection,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDocs,
  orderBy,
  query,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";

const OFFERS_COLLECTION = "offers";

export const getOffers = async () => {
  const q = query(collection(db, OFFERS_COLLECTION), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((o) => o.type !== "meet-&-greet");
};

export const getOfferById = async (id) => {
  try {
    const docRef = doc(db, OFFERS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching offer by ID:", error);
    throw error;
  }
};

export const addOffer = async (offerData, imagesArray = []) => {
  const offerRef = doc(collection(db, OFFERS_COLLECTION));
  
  if (imagesArray && imagesArray.length > 0) {
    await setDoc(doc(db, "offerImages", offerRef.id), {
      offerId: offerRef.id,
      images: imagesArray,
      updatedAt: serverTimestamp()
    });
    offerData.imagesRef = offerRef.id;
    offerData.image = imagesArray[0]; 
  } else {
    offerData.image = offerData.image || ""; // Keep existing if given
  }

  await setDoc(offerRef, {
    ...offerData,
    type: "offer",
    id: offerRef.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  
  return offerRef.id;
};

export const updateOffer = async (id, offerData, imagesArray = null) => {
  // If imagesArray is provided, we update the offerImages collection
  if (imagesArray !== null) {
    await setDoc(doc(db, "offerImages", id), {
      offerId: id,
      images: imagesArray,
      updatedAt: serverTimestamp()
    });
    offerData.imagesRef = id;
    if (imagesArray.length > 0) {
      offerData.image = imagesArray[0];
    }
  }

  const docRef = doc(db, OFFERS_COLLECTION, id);
  await updateDoc(docRef, {
    ...offerData,
    type: offerData.type || "offer",
    updatedAt: serverTimestamp(),
  });
};

export const deleteOffer = async (id) => {
  const docRef = doc(db, OFFERS_COLLECTION, id);
  await deleteDoc(docRef);
  
  const imagesRef = doc(db, "offerImages", id);
  try {
    await deleteDoc(imagesRef);
  } catch (err) {
    console.error("Error deleting offer images document", err);
  }
};

export const getOfferImages = async (offerId) => {
  try {
    const docRef = doc(db, "offerImages", offerId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data().images || [];
    }
    return [];
  } catch (error) {
    console.error("Error fetching offer images:", error);
    return [];
  }
};

// Section-level settings
const SETTINGS_COLLECTION = "siteSettings";
const OFFERS_SECTION_DOC_ID = "offers-section";

export const getOffersSectionData = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, OFFERS_SECTION_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching offers section data:", error);
    throw error;
  }
};

export const updateOffersSectionData = async (data) => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, OFFERS_SECTION_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error("Error updating offers section data:", error);
    throw error;
  }
};

export const deleteOffersSection = async () => {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, OFFERS_SECTION_DOC_ID);
    await updateDoc(docRef, { isActive: false });
  } catch (error) {
    console.error("Error deleting offers section:", error);
    throw error;
  }
};
