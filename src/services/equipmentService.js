import { db } from "../Firebase/firebase.config";
import { doc, getDoc, setDoc } from "firebase/firestore";

const EXTRAS_DOC_ID = "equipmentExtras";
const CONFIG_COLLECTION = "adminSettings";

export const getEquipmentExtras = async () => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, EXTRAS_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching equipment extras:", error);
    throw error;
  }
};

export const updateEquipmentExtras = async (data) => {
  try {
    const docRef = doc(db, CONFIG_COLLECTION, EXTRAS_DOC_ID);
    await setDoc(docRef, { ...data, updatedAt: new Date() });
  } catch (error) {
    console.error("Error updating equipment extras:", error);
    throw error;
  }
};

export const initializeEquipmentExtras = async () => {
  const initialData = {
    luggages: {
      title: "Luggages",
      chargeable: true,
      pricePerItem: 0,
      items: {
        skiBag: { name: "Ski Bag", pricePerItem: 10, active: true },
        bicycle: { name: "Bicycle", pricePerItem: 15, active: true },
      },
    },
    childSeats: {
      title: "Child Seats",
      chargeable: true,
      pricePerItem: 0,
      items: {
        babySeat: {
          name: "Baby Car Seat",
          description: "Up to 9 months",
          pricePerItem: 5,
          active: true,
        },
        childSeat: {
          name: "Child Seat",
          description: "9 months – 3 years",
          pricePerItem: 5,
          active: true,
        },
        booster: {
          name: "Booster",
          description: "3 – 12 years",
          pricePerItem: 5,
          active: true,
        },
      },
    },
    pets: {
      title: "Pets",
      chargeable: true,
      pricePerItem: 10,
      items: {
        item_dog: {
          name: "Dog",
          description: "Small or Medium dog",
          pricePerItem: 15,
          active: true,
          isFree: false,
        },
        item_transport_box: {
          name: "Pet in transport box",
          description: "Safe pet carrier box",
          pricePerItem: 10,
          active: true,
          isFree: false,
        },
      },
    },
    wheelchair: {
      title: "Wheelchair",
      chargeable: false,
      pricePerItem: 0,
    },
  };

  try {
    const docRef = doc(db, CONFIG_COLLECTION, EXTRAS_DOC_ID);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      await setDoc(docRef, initialData);
      return initialData;
    }
    return docSnap.data();
  } catch (error) {
    console.error("Error initializing equipment extras:", error);
    throw error;
  }
};
