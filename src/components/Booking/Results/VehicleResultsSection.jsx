import { useState, useEffect, useRef } from "react";
import { collection, query, where, onSnapshot, collectionGroup } from "firebase/firestore";
import { db } from "../../../config/firebase";
import { useNavigate } from "react-router-dom";
import VehicleCard from "./VehicleCard";
import VehicleCardSkeleton from "./VehicleCardSkeleton";
import TripSummaryBar from "./TripSummaryBar";
import { BOOKING_STORAGE_KEY } from "../../../utils/sessionUtils";
import { useFirestore } from "../../../context/FirestoreContext";

const VehicleResultsSection = ({ distanceKm, durationText, tripData }) => {
  const { vehicles: fetchedVehicles, extrasConfig, returnDiscount, globalLoading } = useFirestore();
  const [vehicles, setVehicles] = useState([]);
  const [paidBookings, setPaidBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [localTripData, setLocalTripData] = useState(tripData);
  const [detectedGovernorate, setDetectedGovernorate] = useState(null);
  const govDetectedRef = useRef(false);
  const [unavailableSlotsCache, setUnavailableSlotsCache] = useState({});
  const [slotsLoading, setSlotsLoading] = useState(true);
  const navigate = useNavigate();



  // Global data fetched via useFirestore

  // Keep local data in sync if prop changes
  useEffect(() => {
    setLocalTripData(tripData);
  }, [tripData]);

  // ─── Detect governorate ONCE from pickup ───
  useEffect(() => {
    const from = localTripData?.from;
    if (!from?.lat || !from?.lng) return;
    if (govDetectedRef.current) return;

    const detect = async () => {
      try {
        const { detectGovernorate } = await import("../../../utils/pricingEngine");

        const pGov = await detectGovernorate(from.lat, from.lng, from.address || from.label || "");

        setDetectedGovernorate({ pickup: pGov });
        govDetectedRef.current = true;
        console.log(`[VehicleResults] Governorate locked: Pickup="${pGov}"`);
      } catch (err) {
        console.warn("[VehicleResults] Governorate detection failed:", err);
        setDetectedGovernorate({ pickup: "" });
        govDetectedRef.current = true;
      }
    };

    detect();
  }, [localTripData?.from?.lat, localTripData?.from?.lng]);

  // Handle Bookings Subscription for availability
  useEffect(() => {
    if (!localTripData?.pickupDate) return;

    // To handle midnight crossovers, we fetch bookings for: Yesterday, Today, and Tomorrow.
    // This covers any buffer window up to 24 hours.
    const currentDate = new Date(localTripData.pickupDate);
    const yesterday = new Date(currentDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(currentDate);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const formatDate = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const dateStrings = [
      formatDate(yesterday),
      formatDate(currentDate),
      formatDate(tomorrow)
    ];

    const q = query(
      collection(db, "bookings"),
      where("pickupDate", "in", dateStrings),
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

  // Fetch unavailable slots for ALL vehicles for the selected date (Real-time with onSnapshot)
  useEffect(() => {
    if (!localTripData?.pickupDate) {
      setSlotsLoading(false);
      return;
    }
    
    setSlotsLoading(true);

    const slotsQuery = query(
      collectionGroup(db, "unavailableSlots"),
      where("date", ">=", localTripData.pickupDate)
    );
    
    const unsubscribe = onSnapshot(slotsQuery, (snap) => {
      const newSlotsMap = {};

      snap.docs.forEach(docSnap => {
        const data = docSnap.data();
        const vehicleId = docSnap.ref.parent.parent.id;
        const cacheKey = vehicleId;
        
        if (!newSlotsMap[cacheKey]) newSlotsMap[cacheKey] = [];
        newSlotsMap[cacheKey].push(data);
      });

      // For vehicles that have no slots, ensure they are in cache as empty
      fetchedVehicles.forEach(vehicle => {
        const cacheKey = vehicle.id;
        if (!newSlotsMap[cacheKey]) newSlotsMap[cacheKey] = [];
      });

      setUnavailableSlotsCache(newSlotsMap);
      setSlotsLoading(false);
    }, (err) => {
      console.error("Failed to listen to slots via collection group:", err);
      setSlotsLoading(false);
    });

    return () => unsubscribe();
  }, [localTripData?.pickupDate, fetchedVehicles.length]);


  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, mins] = timeStr.split(':').map(Number);
    return hours * 60 + mins;
  };


  useEffect(() => {
    if (!distanceKm) return;
    // Wait for governorate detection to finish before calculating prices
    if (detectedGovernorate === null) return;

    // Only show full-page skeleton loader on initial load
    if (vehicles.length === 0) {
      setLoading(true);
    }
    setError(null);

    if (globalLoading) return; // Wait for global data to load

    const processVehicles = async () => {
      try {
        const { calculateTripPrice } = await import("../../../utils/pricingEngine");

        // Calculate prices and availability for each vehicle
        const vehiclesProcessed = await Promise.all(fetchedVehicles.map(async (vehicle) => {
          const distance = parseFloat(distanceKm) || 0;
          const baseFare = vehicle.baseFare || 0;

          // 1. Advanced Pricing Logic — uses cached pickup governorate
          const pPricing = await calculateTripPrice(vehicle.id, distance, detectedGovernorate.pickup, vehicle);

          let tripBasePrice = pPricing.totalPrice + baseFare;
          let priceTotal = tripBasePrice;
          let returnDiscountAmount = 0;
          let returnDiscountPercentage = 0;

          if (localTripData?.isReturn) {
            priceTotal = tripBasePrice * 2;
            if (returnDiscount?.enabled && returnDiscount?.discountPercentage > 0) {
              returnDiscountPercentage = returnDiscount.discountPercentage;
              // Discount applies only to the return trip price
              returnDiscountAmount = tripBasePrice * (returnDiscountPercentage / 100);
              priceTotal -= returnDiscountAmount;
            }
          }

          // 2. Availability Logic (Dynamic buffer and Total Units)
          const totalUnits = vehicle.totalUnits || 1;
          const bufferHours = vehicle.availabilityBufferHours ?? 4;
          const bufferMs = bufferHours * 60 * 60 * 1000;

          // Helper to combine date and time strings into a reliable Date object
          const toDateTime = (dateStr, timeStr) => {
            if (!dateStr || !timeStr) return null;
            return new Date(`${dateStr}T${timeStr}:00`);
          };

          const userDateTime = toDateTime(localTripData.pickupDate, localTripData.pickupTime);
          if (!userDateTime || isNaN(userDateTime.getTime())) {
            // Fallback or skip
          }

          const vehicleConflicts = paidBookings.filter((b) => {
            if (b.vehicleType !== vehicle.name) return false;

            const bookingDateTime = toDateTime(b.pickupDate, b.pickupTime);
            if (!bookingDateTime || isNaN(bookingDateTime.getTime())) return false;

            // blockedStart = bookingDateTime - buffer
            // blockedEnd = bookingDateTime + buffer
            const blockedStart = bookingDateTime.getTime() - bufferMs;
            const blockedEnd = bookingDateTime.getTime() + bufferMs;

            const userTime = userDateTime.getTime();
            return userTime >= blockedStart && userTime <= blockedEnd;
          });

          if (vehicleConflicts.length > 0) {
            console.log(`[Availability Debug] Vehicle: ${vehicle.name}`, {
              activeUnits: vehicleConflicts.length,
              totalUnits,
              conflicts: vehicleConflicts.map(c => ({ id: c.id, time: `${c.pickupDate} ${c.pickupTime}` })),
              userRequested: `${localTripData.pickupDate} ${localTripData.pickupTime}`
            });
          }

          const activeUnits = vehicleConflicts.length;
          const availableUnits = totalUnits - activeUnits;
          const isTimeAvailable = availableUnits > 0;

          const isGovAvailable = pPricing.isAvailable;

          // 3. Admin Blocked Slots Availability
          const vehicleBlockedSlots = unavailableSlotsCache[vehicle.id] || [];

          const sortedSlots = [...vehicleBlockedSlots].sort((a, b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date);
            return a.fromTime.localeCompare(b.fromTime);
          });

          let isSlotAvailable = true;
          let blockedTimeStr = "";
          let continuousEndDateTime = null;

          if (sortedSlots.length > 0) {
            const currentPickupMins = timeToMinutes(localTripData.pickupTime);
            for (const slot of sortedSlots) {
              if (slot.date === localTripData.pickupDate) {
                const fromMins = timeToMinutes(slot.fromTime);
                const toMins = timeToMinutes(slot.toTime);
                if (currentPickupMins >= fromMins && currentPickupMins <= toMins) {
                  isSlotAvailable = false;
                  blockedTimeStr = `${slot.fromTime} to ${slot.toTime}`;
                  continuousEndDateTime = toDateTime(slot.date, slot.toTime);
                  break;
                }
              }
            }

            if (!isSlotAvailable && continuousEndDateTime) {
              for (const slot of sortedSlots) {
                const slotStartDateTime = toDateTime(slot.date, slot.fromTime);
                const slotEndDateTime = toDateTime(slot.date, slot.toTime);
                if (slotStartDateTime && slotEndDateTime) {
                  // Check if slot overlaps or is continuous (within 1 min)
                  if (slotStartDateTime.getTime() <= continuousEndDateTime.getTime() + 60000) {
                    if (slotEndDateTime.getTime() > continuousEndDateTime.getTime()) {
                      continuousEndDateTime = slotEndDateTime;
                    }
                  }
                }
              }
            }
          }

          const isAvailable = isTimeAvailable && isGovAvailable && isSlotAvailable;

          // --- Calculate nextAvailableTime (Smart Suggestion Engine) ---
          let nextAvailableTime = null;

          if (!isAvailable) {
            const allBlockedEnds = [];

            // 1. Add ends of conflicting paid bookings
            vehicleConflicts.forEach(b => {
              const bDateTime = toDateTime(b.pickupDate, b.pickupTime);
              if (bDateTime) {
                // Buffer end is the true availability time
                allBlockedEnds.push(bDateTime.getTime() + bufferMs);
              }
            });

            // 2. Add end of manual slot if blocked
            if (!isSlotAvailable && continuousEndDateTime) {
              allBlockedEnds.push(continuousEndDateTime.getTime());
            }

            if (allBlockedEnds.length > 0) {
              // STEP 8: Choose the MAX (latest one) to avoid ALL conflicts
              nextAvailableTime = new Date(Math.max(...allBlockedEnds));
            }
          }
          // -----------------------------------


          return {
            ...vehicle,
            priceTotal: Math.max(0, priceTotal),
            tripBasePrice: localTripData?.isReturn ? tripBasePrice * 2 : tripBasePrice,
            returnDiscountAmount,
            returnDiscountPercentage,
            isAvailable,
            isGovUnavailable: !isGovAvailable, // Flag for specific governorate unavailability
            displayImage: vehicle.imageBase64 || vehicle.images?.[0] || "",
            hasSoftDrink:
              vehicle.softDrinkIncluded ?? vehicle.softDrink ?? false,
            blockedTimeStr: blockedTimeStr,
            blockEndDate: isSlotAvailable ? null : localTripData.pickupDate,
            blockEndTime: isSlotAvailable ? null : blockedTimeStr.split(' to ')[1],
            availableUnits,
            totalUnits,
            nextAvailableTime,
            userPickupTime: userDateTime.getTime(),
            isMaintenance: !isSlotAvailable,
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
        console.error("Processing Error: ", err);
        setError("Failed to process vehicle data.");
        setLoading(false);
      }
    };

    processVehicles();
  }, [
    distanceKm,
    detectedGovernorate,
    localTripData?.isReturn,
    localTripData?.people,
    localTripData?.luggage?.small,
    localTripData?.luggage?.medium,
    localTripData?.luggage?.large,
    localTripData?.pickupTime,
    localTripData?.pickupDate,
    paidBookings,
    returnDiscount,
    fetchedVehicles,
    globalLoading,
    unavailableSlotsCache,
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

  if (loading || slotsLoading) {
    return (
      <section className="container mx-auto mt-8" id="vehicle-results">
        <div className="animate-pulse mb-6 h-16 bg-background1 border border-border1 rounded-3xl w-full"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {[1, 2, 3].map((n) => (
            <div key={n} className="h-[500px]">
              <VehicleCardSkeleton />
            </div>
          ))}
        </div>
      </section>
    );
  }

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
    <section
      className="container mx-auto animate-in fade-in duration-500"
      id="vehicle-results"
    >
      <TripSummaryBar
        from={tripData?.from?.address}
        to={tripData?.destination?.address}
        distance={distanceKm}
        duration={durationText}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {vehicles.map((vehicle, index) => (
          <div
            key={vehicle.id}
            className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-500"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <VehicleCard
              name={vehicle.name}
              priceTotal={vehicle.priceTotal}
              tripBasePrice={vehicle.tripBasePrice}
              returnDiscountAmount={vehicle.returnDiscountAmount}
              returnDiscountPercentage={vehicle.returnDiscountPercentage}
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
              isGovUnavailable={vehicle.isGovUnavailable}
              isMaintenance={vehicle.isMaintenance}
              pickupGovName={detectedGovernorate?.pickup}
              isBestMatch={vehicle.isBestMatch}
              showWarning={vehicle.showWarning}
              blockedTimeStr={vehicle.blockedTimeStr}
              blockEndDate={vehicle.blockEndDate}
              blockEndTime={vehicle.blockEndTime}
              availableUnits={vehicle.availableUnits}
              totalUnits={vehicle.totalUnits}
              nextAvailableTime={vehicle.nextAvailableTime}
              userPickupTime={vehicle.userPickupTime}
              isReturn={localTripData?.isReturn}
              extrasConfig={extrasConfig}
              initialExtras={localTripData?.extras}
              onExtrasChange={handleExtrasChange}
              onSelect={(selections) =>
                handleSelectVehicle(vehicle, selections)
              }
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default VehicleResultsSection;
