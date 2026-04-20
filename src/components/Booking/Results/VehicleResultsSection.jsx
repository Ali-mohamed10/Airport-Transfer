import { useState, useEffect, useRef } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../../Firebase/firebase.config";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import VehicleCard from "./VehicleCard";
import TripSummaryBar from "./TripSummaryBar";
import Loader from "../../Loader";
import { getEquipmentExtras } from "../../../services/equipmentService";
import { BOOKING_STORAGE_KEY } from "../../../utils/sessionUtils";

const VehicleResultsSection = ({ distanceKm, durationText, tripData }) => {
  const [vehicles, setVehicles] = useState([]);
  const [paidBookings, setPaidBookings] = useState([]);
  const [extrasConfig, setExtrasConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [localTripData, setLocalTripData] = useState(tripData);
  const [detectedGovernorate, setDetectedGovernorate] = useState(null);
  const govDetectedRef = useRef(false);
  const navigate = useNavigate();

  // Keep local data in sync if prop changes
  useEffect(() => {
    setLocalTripData(tripData);
  }, [tripData]);

  // ─── Detect governorate ONCE from pickup lat/lng ───
  useEffect(() => {
    const from = localTripData?.from;
    if (!from?.lat || !from?.lng) return;
    if (govDetectedRef.current) return; // Already detected for this session

    const detect = async () => {
      try {
        const { detectGovernorate } = await import("../../../utils/pricingEngine");
        const gov = await detectGovernorate(
          from.lat,
          from.lng,
          from.address || from.label || ""
        );
        setDetectedGovernorate(gov);
        govDetectedRef.current = true;
        console.log(`[VehicleResults] Governorate locked: "${gov}"`);
      } catch (err) {
        console.warn("[VehicleResults] Governorate detection failed:", err);
        setDetectedGovernorate("");
        govDetectedRef.current = true;
      }
    };

    detect();
  }, [localTripData?.from?.lat, localTripData?.from?.lng]);

  // Handle Bookings Subscription for availability
  useEffect(() => {
    if (!localTripData?.pickupDate) return;

    const q = query(
      collection(db, "bookings"),
      where("pickupDate", "==", localTripData.pickupDate),
      where("paymentStatus", "==", "paid"),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const bookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPaidBookings(bookings);
      },
      (err) => {
        console.error("Paid Bookings Subscription Error:", err);
      },
    );

    return () => unsubscribe();
  }, [localTripData?.pickupDate]);

  useEffect(() => {
    if (!distanceKm) return;
    // Wait for governorate detection to finish before calculating prices
    if (detectedGovernorate === null) return;

    setLoading(true);
    setError(null);

    // Fetch Extras Config
    getEquipmentExtras()
      .then((cfg) => setExtrasConfig(cfg))
      .catch((err) => console.error("Extras Fetch Error:", err));

    const q = query(
      collection(db, "vehicleTypes"),
      where("active", "==", true),
    );

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        try {
          const fetchedVehicles = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          const { calculateTripPrice } = await import("../../../utils/pricingEngine");

          // Calculate current booking time for comparison
          const currentPickupTimeStr = `${localTripData.pickupDate}T${localTripData.pickupTime}`;
          const currentPickupDateObj = new Date(currentPickupTimeStr).getTime();

          // Calculate prices and availability for each vehicle
          const vehiclesProcessed = await Promise.all(fetchedVehicles.map(async (vehicle) => {
            const distance = parseFloat(distanceKm) || 0;
            const baseFare = vehicle.baseFare || 0;

            // 1. Advanced Pricing Logic — uses cached governorate
            const pricingResult = await calculateTripPrice(vehicle.id, distance, detectedGovernorate, vehicle);
            let priceTotal = pricingResult.totalPrice + baseFare;

            if (localTripData?.isReturn) {
              priceTotal *= 2;
            }

            // 2. Availability Logic (4-hour window)
            const vehicleConflicts = paidBookings.filter((b) => {
              if (b.vehicleType !== vehicle.name) return false;

              const existingPickupTimeStr = `${b.pickupDate}T${b.pickupTime}`;
              const existingPickupDateObj = new Date(
                existingPickupTimeStr,
              ).getTime();

              if (isNaN(currentPickupDateObj) || isNaN(existingPickupDateObj))
                return false;

              const diffMs = Math.abs(
                currentPickupDateObj - existingPickupDateObj,
              );
              const diffHours = diffMs / (1000 * 60 * 60);

              return diffHours < 4;
            });

            const isAvailable = vehicleConflicts.length === 0;

            return {
              ...vehicle,
              priceTotal,
              isAvailable,
              displayImage: vehicle.imageBase64 || vehicle.images?.[0] || "",
              hasSoftDrink:
                vehicle.softDrinkIncluded ?? vehicle.softDrink ?? false,
            };
          }));

          // Calculate requested luggage units
          const lSmall = parseInt(localTripData?.luggage?.small) || 0;
          const lMedium = parseInt(localTripData?.luggage?.medium) || 0;
          const lLarge = parseInt(localTripData?.luggage?.large) || 0;
          const totalLuggageUnits = lSmall * 1 + lMedium * 2 + lLarge * 3;

          const passengerCount = parseInt(localTripData?.people) || 1;

          // Filter by capacity (passengers and luggage)
          const filteredVehicles = vehiclesProcessed.filter((vehicle) => {
            const vehicleMaxPassengers = parseInt(vehicle.maxPassengers) || 0;
            
            // Handle if maxLuggage is an object or a number
            let vehicleMaxLuggage = 0;
            if (typeof vehicle.maxLuggage === "object" && vehicle.maxLuggage !== null) {
              const vS = parseInt(vehicle.maxLuggage.small) || 0;
              const vM = parseInt(vehicle.maxLuggage.medium) || 0;
              const vL = parseInt(vehicle.maxLuggage.large) || 0;
              vehicleMaxLuggage = vS * 1 + vM * 2 + vL * 3;
            } else {
              vehicleMaxLuggage = parseInt(vehicle.maxLuggage) || 0;
            }

            return (
              vehicleMaxPassengers >= passengerCount &&
              vehicleMaxLuggage >= totalLuggageUnits
            );
          });

          // Sort by availability, then best match score, then price
          const sortedVehicles = filteredVehicles.sort((a, b) => {
            if (a.isAvailable !== b.isAvailable) {
              return a.isAvailable ? -1 : 1;
            }

            // Match Score calculations
            const aMaxP = parseInt(a.maxPassengers) || 0;
            let aMaxL = 0;
            if (typeof a.maxLuggage === "object" && a.maxLuggage !== null) {
              aMaxL = (parseInt(a.maxLuggage.small) || 0) * 1 + 
                      (parseInt(a.maxLuggage.medium) || 0) * 2 + 
                      (parseInt(a.maxLuggage.large) || 0) * 3;
            } else {
              aMaxL = parseInt(a.maxLuggage) || 0;
            }
            const aScore = aMaxP - passengerCount + (aMaxL - totalLuggageUnits);

            const bMaxP = parseInt(b.maxPassengers) || 0;
            let bMaxL = 0;
            if (typeof b.maxLuggage === "object" && b.maxLuggage !== null) {
              bMaxL = (parseInt(b.maxLuggage.small) || 0) * 1 + 
                      (parseInt(b.maxLuggage.medium) || 0) * 2 + 
                      (parseInt(b.maxLuggage.large) || 0) * 3;
            } else {
              bMaxL = parseInt(b.maxLuggage) || 0;
            }
            const bScore = bMaxP - passengerCount + (bMaxL - totalLuggageUnits);

            if (aScore !== bScore) {
              return aScore - bScore; // Lower score is better match
            }

            return a.priceTotal - b.priceTotal;
          });

          // Mark Top Matches and Warning States
          const finalVehicles = sortedVehicles.map((v, index) => {
            let vMaxL = 0;
            if (typeof v.maxLuggage === "object" && v.maxLuggage !== null) {
              vMaxL = (parseInt(v.maxLuggage.small) || 0) * 1 + 
                      (parseInt(v.maxLuggage.medium) || 0) * 2 + 
                      (parseInt(v.maxLuggage.large) || 0) * 3;
            } else {
              vMaxL = parseInt(v.maxLuggage) || 0;
            }
            
            // Show warning if vehicle luggage capacity is close to what's requested (tight fit)
            const isTightFit =
              vMaxL - totalLuggageUnits <= 1 && totalLuggageUnits > 0;

            return {
              ...v,
              numericMaxLuggage: vMaxL,
              isBestMatch: index < 2 && v.isAvailable, // Badge for top 2
              showWarning: isTightFit,
            };
          });

          setVehicles(finalVehicles);
          setLoading(false);
        } catch (err) {
          console.error("Firestore Error: ", err);
          setError("Failed to process vehicle data.");
          setLoading(false);
        }
      },
      (err) => {
        console.error("Firestore Subscription Error: ", err);
        setError("Failed to load vehicle options. Please try again.");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [
    distanceKm,
    detectedGovernorate,
    localTripData?.isReturn,
    localTripData?.people,
    localTripData?.luggage?.small,
    localTripData?.luggage?.medium,
    localTripData?.luggage?.large,
    localTripData?.pickupTime,
    paidBookings,
  ]);

  const handleExtrasChange = (newExtras) => {
    const updatedData = {
      ...localTripData,
      extras: newExtras,
    };
    setLocalTripData(updatedData);

    // Persist to session storage so it survives refresh
    try {
      const entry = {
        data: updatedData,
        savedAt: Date.now(),
      };
      sessionStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(entry));
    } catch (err) {
      console.warn("Failed to persist extras change:", err);
    }
  };

  const handleSelectVehicle = (vehicle, extraSelections = {}) => {
    navigate("/checkout", {
      state: {
        selectedVehicle: { ...vehicle, ...extraSelections },
        distanceKm,
        durationText,
        bookingData: localTripData,
      },
    });
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader />
        <p className="text-foreground2 font-medium animate-pulse">
          Calculating best prices for your trip...
        </p>
      </div>
    );

  if (error)
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-8 rounded-3xl text-center max-w-2xl mx-auto my-12">
        <p className="text-red-600 dark:text-red-400 font-bold mb-2">Error</p>
        <p className="text-foreground2">{error}</p>
      </div>
    );

  if (vehicles.length === 0)
    return (
      <div className="text-center py-24">
        <p className="text-foreground2 text-xl font-bold mb-3">
          No vehicles match your requirements
        </p>
        <p className="text-foreground2 opacity-80">
          Try reducing luggage or increasing vehicle size in your search.
        </p>
      </div>
    );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 mt-8"
      id="vehicle-results"
    >
      <TripSummaryBar
        from={tripData?.from?.address}
        to={tripData?.destination?.address}
        distance={distanceKm}
        duration={durationText}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
        <AnimatePresence>
          {vehicles.map((vehicle, index) => (
            <motion.div
              key={vehicle.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { delay: index * 0.1, duration: 0.5 },
              }}
            >
                <VehicleCard
                  name={vehicle.name}
                  priceTotal={vehicle.priceTotal}
                  minTripPrice={vehicle.minTripPrice}
                  maxPassengers={vehicle.maxPassengers}
                  maxLuggage={vehicle.maxLuggage}
                  numericMaxLuggage={vehicle.numericMaxLuggage}
                  maxWaitMinutes={vehicle.maxWaitMinutes}
                  waitingPricePerHour={vehicle.waitingPricePerHour}
                  softDrink={vehicle.hasSoftDrink}
                  amenities={vehicle.amenities}
                  refundHours={vehicle.refundHours}
                  showCancellation={vehicle.showCancellation}
                  image={vehicle.displayImage}
                  rating={vehicle.rating}
                  isAvailable={vehicle.isAvailable}
                  isBestMatch={vehicle.isBestMatch}
                  showWarning={vehicle.showWarning}
                  isReturn={localTripData?.isReturn}
                  extrasConfig={extrasConfig}
                  initialExtras={localTripData?.extras}
                  onExtrasChange={handleExtrasChange}
                  onSelect={(selections) =>
                    handleSelectVehicle(vehicle, selections)
                  }
                />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};

export default VehicleResultsSection;
