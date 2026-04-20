import { db } from "../Firebase/firebase.config";
import {
  collection,
  doc,
  setDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";

const vehicles = [
  {
    id: "sedan",
    name: "Standard Sedan",
    pricePerKm: 2.5,
    maxPassengers: 4,
    maxLuggage: 2,
    maxWaitMinutes: 30,
    softDrink: true,
    refundHours: 24,
    images: [
      "/src/assets/imgs/Cars/Sedan/CAR_Ww20t0Ws.webp",
      "/src/assets/imgs/Cars/Sedan/11038_1749231475839165_big-up_8e6ca48eaa051a4dc1821b104a12c89e_1.webp",
    ],
    active: true,
  },
  {
    id: "suv",
    name: "Luxury SUV",
    pricePerKm: 4.5,
    maxPassengers: 6,
    maxLuggage: 4,
    maxWaitMinutes: 45,
    softDrink: true,
    refundHours: 24,
    images: [
      "/src/assets/imgs/Cars/SUV/CAR_9N9rg03l.webp",
      "/src/assets/imgs/Cars/SUV/11039_17492315328103158_2020-mitsubishi-xpander-cross.webp",
    ],
    active: true,
  },
  {
    id: "private-van",
    name: "Business Van",
    pricePerKm: 6.0,
    maxPassengers: 9,
    maxLuggage: 8,
    maxWaitMinutes: 45,
    softDrink: true,
    refundHours: 24,
    images: [
      "/src/assets/imgs/Cars/Private Van/CAR_V3EZ4Fjz.webp",
      "/src/assets/imgs/Cars/Private Van/ToyotaHiace.webp",
    ],
    active: true,
  },
  {
    id: "private-bus",
    name: "Airport Minibus",
    pricePerKm: 10.0,
    maxPassengers: 25,
    maxLuggage: 20,
    maxWaitMinutes: 60,
    softDrink: true,
    refundHours: 48,
    images: [
      "/src/assets/imgs/Cars/Private Bus/7907_17048594089148045_Toyota_Hiace.webp",
    ],
    active: true,
  },
];

/**
 * Seeds the vehicleTypes collection in Firestore.
 * Using setDoc to allow specific document IDs (e.g., 'sedan').
 */
export const seedVehicleTypes = async (forceSeed = false) => {
  if (!forceSeed) {
    console.warn(
      "⚠️ Skipping vehicle seeding to prevent overwriting admin changes. Pass 'true' to force seed.",
    );
    return;
  }

  console.log("🚀 Starting vehicle types seeding...");

  const collectionRef = collection(db, "vehicleTypes");

  try {
    for (const vehicle of vehicles) {
      const { id, ...vehicleData } = vehicle;
      const docRef = doc(collectionRef, id);

      // Check if document already exists to avoid redundant writes if desired
      // Using setDoc with { merge: true } to update existing or create new
      await setDoc(
        docRef,
        {
          ...vehicleData,
          createdAt: serverTimestamp(),
        },
        { merge: true },
      );

      console.log(`✅ Seeded vehicle: ${vehicle.name} (${id})`);
    }

    console.log("🎯 All vehicle types have been successfully seeded!");
  } catch (error) {
    console.error("❌ Error seeding vehicle types:", error);
  }
};
