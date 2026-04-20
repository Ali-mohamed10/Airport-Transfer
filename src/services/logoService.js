import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc } from "firebase/firestore";

const LOGO_DOC_ID = "logo_settings";

export const getLogoData = async () => {
  try {
    const docRef = doc(db, "settings", LOGO_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      // Default data
      return {
        text: "V E G Y P T",
        image: null, // Will use local fallback
        imageDark: null,
      };
    }
  } catch (error) {
    console.error("Error fetching logo data:", error);
    return { text: "V E G Y P T", image: null, imageDark: null };
  }
};

export const updateLogoData = async (data) => {
  try {
    const docRef = doc(db, "settings", LOGO_DOC_ID);
    await setDoc(docRef, data, { merge: true });
  } catch (error) {
    console.error("Error updating logo data:", error);
    throw error;
  }
};
