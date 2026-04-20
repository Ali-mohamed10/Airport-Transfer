import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { VscChevronRight, VscWatch, VscDash, VscAdd } from "react-icons/vsc";

// Sub-components
import GoogleLocationInput from "../location/GoogleLocationInput";
import DatePicker from "./DatePicker";
import TimePicker from "./TimePicker";
import PeopleSelector from "./PeopleSelector";
import LuggageSelector from "./LuggageSelector";
import ReturnToggle from "./ReturnToggle";
import FlightNumberInput from "./FlightNumberInput";
import TripMapSection from "./Map/TripMapSection";
import BookingExtras from "./BookingExtras";
import { getEquipmentExtras } from "../../services/equipmentService";
import { useAutoSaveBooking } from "../../hooks/useAutoSaveBooking";
import { useAuth } from "../../context/AuthContext";
import { getBookingLabels } from "../../services/bookingSettingsService";

const TripBookingForm = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [from, setFrom] = useState(null);
  const [destination, setDestination] = useState(null);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [isReturn, setIsReturn] = useState(false);
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [people, setPeople] = useState(1);
  const [luggage, setLuggage] = useState({ small: 0, medium: 0, large: 0 });
  const [flightNumber, setFlightNumber] = useState("");
  const [isFlightNumberUnknown, setIsFlightNumberUnknown] = useState(false);

  // Extras state
  const [extras, setExtras] = useState({
    luggages: {},
    childSeats: {},
    pets: {},
    wheelchair: 0,
    waitingHours: 0,
  });
  const [extrasConfig, setExtrasConfig] = useState(null);
  const [labels, setLabels] = useState({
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
    submitButton: "Search Available Vehicles",
    clearButton: "Clear Form",
  });

  // States to capture map results
  const [distanceKm, setDistanceKm] = useState("");
  const [durationText, setDurationText] = useState("");

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  // --- Auto-Save & Restore System ---
  const { clearStorage } = useAutoSaveBooking(
    {
      from,
      destination,
      pickupDate,
      pickupTime,
      isReturn,
      returnDate,
      returnTime,
      people,
      luggage,
      extras,
      flightNumber,
      isFlightNumberUnknown,
    },
    (restoredData) => {
      if (restoredData.from) setFrom(restoredData.from);
      if (restoredData.destination) setDestination(restoredData.destination);
      if (restoredData.pickupDate) setPickupDate(restoredData.pickupDate);
      if (restoredData.pickupTime) setPickupTime(restoredData.pickupTime);
      if (restoredData.isReturn !== undefined)
        setIsReturn(restoredData.isReturn);
      if (restoredData.returnDate) setReturnDate(restoredData.returnDate);
      if (restoredData.returnTime) setReturnTime(restoredData.returnTime);
      if (restoredData.people) setPeople(restoredData.people);
      if (restoredData.luggage) setLuggage(restoredData.luggage);
      if (restoredData.extras) setExtras(restoredData.extras);
      if (restoredData.flightNumber) setFlightNumber(restoredData.flightNumber);
      if (restoredData.isFlightNumberUnknown !== undefined)
        setIsFlightNumberUnknown(restoredData.isFlightNumberUnknown);
    },
  );

  useEffect(() => {
    getEquipmentExtras()
      .then((cfg) => setExtrasConfig(cfg))
      .catch((err) => console.error("Extras Fetch Error:", err));

    getBookingLabels()
      .then((l) => setLabels(l))
      .catch((err) => console.error("Labels Fetch Error:", err));
  }, []);

  // Listen for logout to clear form
  useEffect(() => {
    if (!currentUser) {
      handleClearForm();
    }
  }, [currentUser]);

  const handleClearForm = () => {
    // Reset States
    setFrom(null);
    setDestination(null);
    setPickupDate("");
    setPickupTime("");
    setIsReturn(false);
    setReturnDate("");
    setReturnTime("");
    setPeople(1);
    setLuggage({ small: 0, medium: 0, large: 0 });
    setFlightNumber("");
    setIsFlightNumberUnknown(false);
    setExtras({
      luggages: {},
      childSeats: {},
      pets: {},
      wheelchair: 0,
      waitingHours: 0,
    });
    // Clear Storage
    clearStorage();
  };

  const handleRouteCalculated = useCallback((distance, duration) => {
    setDistanceKm(distance);
    setDurationText(duration);
  }, []);

  const updateExtra = (category, itemId, value) => {
    setExtras((prev) => {
      if (itemId) {
        return {
          ...prev,
          [category]: {
            ...prev[category],
            [itemId]: value,
          },
        };
      }
      return {
        ...prev,
        [category]: value,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !from ||
      !destination ||
      !pickupDate ||
      !pickupTime ||
      (!flightNumber && !isFlightNumberUnknown)
    ) {
      alert(
        "Please fill in all required fields: Locations, Date, Time, Flight Number, People, and Luggage.",
      );
      return;
    }

    if (isReturn && (!returnDate || !returnTime)) {
      alert("Please fill in return date and time.");
      return;
    }

    if (!distanceKm) {
      alert(
        "Routing information is not available yet. Please wait for the map to calculate the trip.",
      );
      return;
    }

    const bookingData = {
      from,
      destination,
      pickupDate,
      pickupTime,
      isReturn,
      returnDate: isReturn ? returnDate : null,
      returnTime: isReturn ? returnTime : null,
      people,
      luggage,
      extras, // Pass the selected extras
      flightNumber: isFlightNumberUnknown ? "UNKNOWN" : flightNumber,
    };

    // Navigate to Search Results page with data
    navigate("/search-results", {
      state: {
        distanceKm,
        durationText,
        bookingData,
      },
    });
  };

  const showMap =
    from?.lat &&
    from?.lng &&
    destination?.lat &&
    destination?.lng &&
    (from.lat !== destination.lat || from.lng !== destination.lng);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`w-full max-w-6xl flex flex-wrap gap-6 mx-auto px-4 pt-8 md:-translate-y-15 transition-all duration-500 ease-in-out ${
        showMap ? "md:flex-nowrap" : "justify-center"
      }`}
    >
      <form
        onSubmit={handleSubmit}
        className={`booking-form bg-background1 border border-border1 rounded-[2.5rem] p-6 md:p-10 shadow-2xl shadow-main/5 backdrop-blur-sm transition-all duration-500 ${
          showMap ? "md:flex-[1.6] min-w-[320px]" : "w-full max-w-7xl"
        }`}
      >
        <div className="flex flex-wrap gap-6 md:gap-8">
          {/* Row 1: From & To */}
          <motion.div
            variants={itemVariants}
            className="w-full md:flex-1 md:min-w-[300px]"
          >
            <GoogleLocationInput
              label={labels.pickupLocation}
              placeholder="Airport, Hotel, or Station..."
              onSelect={setFrom}
              value={from}
              required
            />
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="w-full md:flex-1 md:min-w-[300px]"
          >
            <GoogleLocationInput
              label={labels.dropoffLocation}
              placeholder="Where are you going?"
              onSelect={setDestination}
              value={destination}
              required
            />
          </motion.div>

          {/* Row 2: Date & Time */}
          <div className="flex flex-wrap gap-4 w-full md:w-auto md:min-w-[350px]">
            <motion.div variants={itemVariants} className="flex-1 min-w-[150px]">
              <DatePicker
                label={labels.pickupDate}
                value={pickupDate}
                onChange={setPickupDate}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </motion.div>
            <motion.div variants={itemVariants} className="flex-1 min-w-[150px]">
              <TimePicker
                label={labels.pickupTime}
                value={pickupTime}
                onChange={setPickupTime}
                required
              />
            </motion.div>
          </div>

          <motion.div
            variants={itemVariants}
            className="flex flex-col justify-end w-full sm:w-auto"
          >
            <ReturnToggle
              label={labels.addReturn}
              isEnabled={isReturn}
              onToggle={setIsReturn}
            />
          </motion.div>

          {/* Return Trip Section (Conditional) */}
          <AnimatePresence>
            {isReturn && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: "auto", opacity: 1, marginTop: 0 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="overflow-hidden border-t border-border1 pt-6 w-full"
              >
                <div className="flex flex-wrap gap-6">
                  <div className="flex-1 min-w-[150px]">
                    <DatePicker
                      label={labels.returnDate}
                      value={returnDate}
                      onChange={setReturnDate}
                      min={pickupDate || new Date().toISOString().split("T")[0]}
                      required={isReturn}
                    />
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <TimePicker
                      label={labels.returnTime}
                      value={returnTime}
                      onChange={setReturnTime}
                      required={isReturn}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div variants={itemVariants} className="flex-1 min-w-[200px]">
            <FlightNumberInput
              label={labels.flightNumber}
              value={flightNumber}
              onChange={setFlightNumber}
              isUnknown={isFlightNumberUnknown}
              onToggleUnknown={setIsFlightNumberUnknown}
              required
            />
          </motion.div>

          <motion.div variants={itemVariants} className="flex-1 min-w-[200px]">
            <PeopleSelector
              label={labels.people}
              value={people}
              onChange={setPeople}
              required
            />
          </motion.div>

          <motion.div variants={itemVariants} className="flex-1 min-w-[200px]">
            <LuggageSelector
              label={labels.luggage}
              value={luggage}
              onChange={setLuggage}
              required
            />
          </motion.div>

          {/* Equipment & Extras Row */}
          <motion.div
            variants={itemVariants}
            className="booking-extras w-full border-t border-border1 pt-6"
          >
            <BookingExtras
              extrasConfig={extrasConfig}
              extras={extras}
              onUpdate={updateExtra}
              variant="grid"
            />

            {/* Extra Waiting Time Control */}
            <div className="mt-8 p-6 bg-background2/40 max-w-2xl rounded-[2.5rem] border border-border1/50">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-background1 shadow-sm text-main flex items-center justify-center text-3xl">
                    <VscWatch />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-foreground1 text-lg">
                      {labels.extraWaiting}
                    </span>
                    <span className="text-sm text-foreground2">
                      Request additional waiting hours if needed.
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() =>
                      updateExtra(
                        "waitingHours",
                        null,
                        Math.max(0, extras.waitingHours - 1),
                      )
                    }
                    className="md:w-12 md:h-12 w-8 h-8 rounded-full bg-background1 border border-border1 flex items-center justify-center hover:border-main hover:text-main transition-all cursor-pointer shadow-sm disabled:opacity-20"
                    disabled={extras.waitingHours === 0}
                  >
                    <VscDash className="md:text-2xl text-lg" />
                  </button>
                  <span className="font-black text-2xl w-8 text-center text-main">
                    {extras.waitingHours}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateExtra("waitingHours", null, extras.waitingHours + 1)
                    }
                    className="md:w-12 md:h-12 w-8 h-8 rounded-full bg-main text-white flex items-center justify-center hover:bg-main/90 transition-all cursor-pointer shadow-lg"
                  >
                    <VscAdd className="md:text-2xl text-lg" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Submit Button Section */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col md:flex-row items-center md:items-end gap-4 w-full mt-4"
          >
            <button
              type="button"
              onClick={handleClearForm}
              className="w-full md:w-auto px-8 py-5 text-foreground2 font-black uppercase text-xs tracking-widest hover:text-red-500 transition-colors cursor-pointer"
            >
              {labels.clearButton}
            </button>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              className="flex-1 w-full bg-main hover:bg-main/90 text-white font-bold py-5 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-colors text-lg"
            >
              {labels.submitButton}
              <VscChevronRight className="text-xl" />
            </motion.button>
          </motion.div>
        </div>
      </form>
      {/* Map Section Wrapper to control flex ratio */}
      {showMap && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:flex-1 w-full"
        >
          <TripMapSection
            origin={from}
            destination={destination}
            onRouteCalculated={handleRouteCalculated}
          />
        </motion.div>
      )}
    </motion.div>
  );
};

export default TripBookingForm;
