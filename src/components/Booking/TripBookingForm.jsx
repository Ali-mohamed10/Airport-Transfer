import React, { useState, useCallback, useEffect, useRef } from "react";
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
import { useAutoSaveBooking } from "../../hooks/useAutoSaveBooking";
import { useAuth } from "../../context/AuthContext";
import { useFirestore } from "../../context/FirestoreContext";

// Arabic aliases for governorate name matching
const GOV_ALIASES = {
  Cairo: ["cairo", "القاهرة", "cairo governorate", "محافظة القاهرة"],
  Alexandria: [
    "alexandria",
    "الإسكندرية",
    "الاسكندرية",
    "alexandria governorate",
    "محافظة الإسكندرية",
  ],
  Giza: ["giza", "الجيزة", "giza governorate", "محافظة الجيزة"],
  Dakahlia: ["dakahlia", "الدقهلية", "محافظة الدقهلية"],
  "Red Sea": ["red sea", "البحر الأحمر", "محافظة البحر الأحمر"],
  Beheira: ["beheira", "البحيرة", "محافظة البحيرة"],
  Fayoum: ["fayoum", "الفيوم", "محافظة الفيوم"],
  Gharbiya: ["gharbiya", "الغربية", "محافظة الغربية"],
  Ismailia: ["ismailia", "الإسماعيلية", "الاسماعيلية", "محافظة الإسماعيلية"],
  Menofia: ["menofia", "المنوفية", "محافظة المنوفية"],
  Minya: ["minya", "المنيا", "محافظة المنيا"],
  Qalyubia: ["qalyubia", "القليوبية", "محافظة القليوبية"],
  "New Valley": ["new valley", "الوادي الجديد", "محافظة الوادي الجديد"],
  Sharqia: ["sharqia", "الشرقية", "محافظة الشرقية"],
  Suez: ["suez", "السويس", "محافظة السويس"],
  Aswan: ["aswan", "أسوان", "محافظة أسوان"],
  Assiut: ["assiut", "أسيوط", "محافظة أسيوط"],
  "Beni Suef": ["beni suef", "بني سويف", "محافظة بني سويف"],
  "Port Said": ["port said", "بورسعيد", "محافظة بورسعيد"],
  Damietta: ["damietta", "دمياط", "محافظة دمياط"],
  "South Sinai": ["south sinai", "جنوب سيناء", "محافظة جنوب سيناء"],
  "Kafr El Sheikh": ["kafr el sheikh", "كفر الشيخ", "محافظة كفر الشيخ"],
  Matrouh: ["matrouh", "مطروح", "مرسى مطروح", "محافظة مطروح"],
  Luxor: ["luxor", "الأقصر", "محافظة الأقصر"],
  Qena: ["qena", "قنا", "محافظة قنا"],
  "North Sinai": ["north sinai", "شمال سيناء", "محافظة شمال سيناء"],
  Sohag: ["sohag", "سوهاج", "محافظة سوهاج"],
};

const TripBookingForm = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [from, setFrom] = useState(null);
  const [pickupLocationError, setPickupLocationError] = useState("");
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
  const [notes, setNotes] = useState("");

  // Extras state
  const [extras, setExtras] = useState({
    luggages: {},
    childSeats: {},
    pets: {},
    wheelchair: 0,
    waitingHours: 0,
  });
  const [extrasConfig, setExtrasConfig] = useState({
    luggages: {
      pricePerItem: 0,
      title: "Egyptologist Tour Guide",
      chargeable: true,
      items: {
        item_1776453709062: {
          isFree: false,
          pricePerItem: 99,
          description: "",
          name: "Italian-speaking tour guide",
          icon: "FaPerson",
          active: true,
        },
        skiBag: {
          pricePerItem: 59,
          active: true,
          name: "English-speaking tour guide",
          icon: "FaPerson",
        },
        item_1776452922962: {
          isFree: false,
          name: "Dutch-speaking tour guide",
          description: "",
          icon: "FaPerson",
          active: true,
          pricePerItem: 199,
        },
        item_1776452916678: {
          isFree: false,
          active: true,
          icon: "FaPerson",
          name: "Japanese-speaking tour guide",
          description: "",
          pricePerItem: 199,
        },
        item_1776453709379: {
          isFree: false,
          description: "",
          name: "Turkish-speaking tour guide",
          active: true,
          icon: "FaPerson",
          pricePerItem: 189,
        },
        item_1776453452846: {
          isFree: false,
          pricePerItem: 199,
          name: "Hebrew-speaking tour guide",
          description: "",
          active: true,
          icon: "FaPerson",
        },
        bicycle: {
          active: true,
          name: "French-speaking tour guide",
          pricePerItem: 99,
          icon: "FaPerson",
        },
        item_1776453708761: {
          isFree: false,
          pricePerItem: 209,
          name: "Portuguese-speaking tour guide",
          description: "",
          active: true,
          icon: "FaPerson",
        },
        item_1776452920145: {
          pricePerItem: 119,
          description: "",
          name: "German-speaking tour guide",
          active: true,
          icon: "FaPerson",
          isFree: false,
        },
        item_1776452920962: {
          icon: "FaPerson",
          active: true,
          description: "",
          name: "Spanish-speaking tour guide",
          pricePerItem: 99,
          isFree: false,
        },
        item_1776452918695: {
          isFree: false,
          pricePerItem: 199,
          description: "",
          name: "Chinese-speaking tour guide",
          icon: "FaPerson",
          active: true,
        },
        item_1776453453430: {
          pricePerItem: 79,
          description: "",
          name: "Arabic-speaking tour guide",
          icon: "FaPerson",
          active: true,
          isFree: false,
        },
        item_1776453452047: {
          isFree: false,
          pricePerItem: 99,
          active: true,
          icon: "FaPerson",
          description: "",
          name: "Russian-speaking tour guide",
        },
      },
      icon: "FaPerson",
    },
    pets: {
      chargeable: true,
      pricePerItem: 20,
      items: {
        item_transport_box: {
          isFree: true,
          pricePerItem: 10,
          description: "Safe pet carrier box",
          name: "Pet in transport box",
          active: true,
          icon: "LuMailbox",
        },
        item_dog: {
          isFree: false,
          pricePerItem: 15,
          name: "Pet",
          description: "Small or Medium dog",
          icon: "LuDog",
          active: true,
        },
      },
      icon: "LuDog",
    },
    childSeats: {
      chargeable: true,
      pricePerItem: 0,
      items: {
        booster: {
          active: true,
          description: "3 – 12 years",
          name: "Child",
          pricePerItem: 5,
          icon: "LuBaby",
        },
        childSeat: {
          pricePerItem: 5,
          active: true,
          description: "9 months – 3 years",
          name: "Child Seat",
          isFree: false,
          icon: "FaBabyCarriage",
        },
        babySeat: {
          pricePerItem: 6,
          active: true,
          description: "Up to 9 months",
          name: "Booster",
          icon: "FaBabyCarriage",
        },
      },
    },
    wheelchair: { pricePerItem: 0, chargeable: false, icon: "FaWheelchair" },
  });
  const [labels, setLabels] = useState({
    pickupLocation: "Pick-up location",
    dropoffLocation: "Drop-off location",
    pickupDate: "Pickup Date",
    pickupTime: "Pickup Time",
    addReturn: "Add Return Trip",
    returnDate: "Return Date",
    returnTime: "Return Time",
    flightNumber: "Flight Number",
    people: "People",
    luggage: "Luggage ",
    extraWaiting: "Extra Waiting Time",
    notes: "Notes",
    submitButton: "Search Available Vehicles",
    clearButton: "Clear Form",
    allowedPickupGovernorates: ["Cairo"],
    returnDiscountPercentage: 50,
    returnDiscountText: "Book a return trip and get 50% off!",
    returnDiscountActive: true,
  });

  // States to capture map results
  const [distanceKm, setDistanceKm] = useState("");
  const [durationText, setDurationText] = useState("");
  const [returnDiscount, setReturnDiscount] = useState({
    enabled: true,
    discountPercentage: 25,
    message: "Enjoy up to 25% off your return Trip",
  });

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
      notes,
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
      if (restoredData.notes) setNotes(restoredData.notes);
    },
  );

  const {
    extrasConfig: ctxExtras,
    returnDiscount: ctxDiscount,
    bookingLabels: labelsFromCtx,
  } = useFirestore();

  useEffect(() => {
    if (ctxExtras) queueMicrotask(() => setExtrasConfig(ctxExtras));
  }, [ctxExtras]);

  useEffect(() => {
    if (labelsFromCtx) queueMicrotask(() => setLabels(labelsFromCtx));
  }, [labelsFromCtx]);

  useEffect(() => {
    if (ctxDiscount) queueMicrotask(() => setReturnDiscount(ctxDiscount));
  }, [ctxDiscount]);

  const handleClearForm = useCallback(() => {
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
    setNotes("");
    setExtras({
      luggages: {},
      childSeats: {},
      pets: {},
      wheelchair: 0,
      waitingHours: 0,
    });
    // Clear Storage
    clearStorage();
  }, [clearStorage]);

  // Listen for logout specifically to clear form
  const prevUserRef = useRef(currentUser);
  useEffect(() => {
    if (prevUserRef.current && !currentUser) {
      queueMicrotask(() => handleClearForm());
    }
    prevUserRef.current = currentUser;
  }, [currentUser, handleClearForm]);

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

  const handleFromSelect = (locationData) => {
    setPickupLocationError("");
    if (!locationData) {
      setFrom(null);
      return;
    }

    if (
      labels.allowedPickupGovernorates &&
      labels.allowedPickupGovernorates.length > 0
    ) {
      const address = (locationData.address || "").toLowerCase();
      const govField = (locationData.governorate || "").toLowerCase();

      const isValid = labels.allowedPickupGovernorates.some((gov) => {
        const aliases = GOV_ALIASES[gov] || [gov.toLowerCase()];
        if (aliases.some((alias) => govField.includes(alias))) return true;
        return aliases.some((alias) => address.includes(alias));
      });

      if (!isValid) {
        setFrom(null);
        setPickupLocationError(
          `Pickup is only available in: ${labels.allowedPickupGovernorates.join(", ")}.\nOther governorates coming soon.`,
        );
        return;
      }
    }

    setFrom(locationData);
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
      notes,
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
    <div
      style={{ overflowAnchor: "none" }}
      className={`w-full container mx-auto  md:px-6 flex flex-wrap gap-6 pt-8 md:-translate-y-15 animate-in fade-in slide-in-from-bottom-5 ${
        showMap ? "md:flex-nowrap" : "justify-center"
      }`}
    >
      {/* Static anchor to prevent browser scroll jumps when form updates */}
      <div id="booking" className="scroll-mt-24"></div>

      <form
        style={{ overflowAnchor: "none" }}
        onSubmit={handleSubmit}
        className={`booking-form bg-background1 border border-border1 rounded-[2.5rem] p-6 shadow-2xl shadow-main/5 backdrop-blur-sm transition-all duration-500 ${
          showMap ? "md:flex-[1.6] min-w-[320px]" : "w-full max-w-full"
        }`}
      >
        <div className="flex flex-wrap gap-6 md:gap-8">
          {/* Row 1: From & To */}
          <div className="w-full md:flex-1 md:min-w-[300px]">
            <div className="flex flex-col gap-1 w-full">
              <GoogleLocationInput
                label={labels.pickupLocation}
                placeholder="Airport, Hotel, or Station..."
                onSelect={handleFromSelect}
                value={from}
                required
              />
              {pickupLocationError && (
                <div className="flex gap-1.5 text-xs text-red-500 px-1 mt-1 animate-in fade-in slide-in-from-top-1">
                  <span className="shrink-0 font-bold">!</span>
                  <span>{pickupLocationError}</span>
                </div>
              )}
            </div>
          </div>

          <div className="w-full md:flex-1 md:min-w-[300px]">
            <GoogleLocationInput
              label={labels.dropoffLocation}
              placeholder="Where are you going?"
              onSelect={setDestination}
              value={destination}
              required
            />
          </div>

          {/* Row 2: Date & Time */}
          <div className="flex flex-wrap gap-4 w-full md:w-auto md:min-w-[350px]">
            <div className="flex-1 min-w-[150px]">
              <DatePicker
                label={labels.pickupDate}
                value={pickupDate}
                onChange={setPickupDate}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </div>
            <div className="flex-1 min-w-[150px]">
              <TimePicker
                label={labels.pickupTime}
                value={pickupTime}
                onChange={setPickupTime}
                required
              />
            </div>
          </div>

          <div className="flex flex-col justify-end w-full sm:w-auto">
            <ReturnToggle
              label={labels.addReturn}
              isEnabled={isReturn}
              onToggle={setIsReturn}
              discountMsg={
                returnDiscount?.enabled && returnDiscount?.message
                  ? returnDiscount.message
                  : null
              }
            />
          </div>

          {/* Return Trip Section (Conditional) */}
          {isReturn && (
            <div className="overflow-hidden border-t border-border1 pt-6 w-full animate-in fade-in slide-in-from-top-2 duration-300">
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
            </div>
          )}

          <div className="flex-[1.5] min-w-[220px]">
            <FlightNumberInput
              label={labels.flightNumber}
              value={flightNumber}
              onChange={setFlightNumber}
              isUnknown={isFlightNumberUnknown}
              onToggleUnknown={setIsFlightNumberUnknown}
              required
            />
          </div>

          <div className="flex-1 min-w-[145px]">
            <PeopleSelector
              label={labels.people}
              value={people}
              onChange={setPeople}
              required
            />
          </div>

          <div className="flex-[2.5] min-w-[280px]">
            <LuggageSelector
              label={labels.luggage}
              value={luggage}
              onChange={setLuggage}
              required
            />
          </div>

          {/* Equipment & Extras Row */}
          <div className="booking-extras w-full border-t border-border1 pt-6">
            <BookingExtras
              extrasConfig={extrasConfig}
              extras={extras}
              onUpdate={updateExtra}
              variant="grid"
            />

            {/* Extra Waiting Time Control */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center">
              <div className="mt-6 p-4 bg-background2/40 max-w-xl rounded-2xl border border-border1/50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-background1 shadow-sm text-main flex items-center justify-center text-xl">
                      <VscWatch />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-foreground1 text-sm">
                        {labels.extraWaiting}
                      </span>
                      <span className="text-xs text-foreground2">
                        Additional waiting hours.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateExtra(
                          "waitingHours",
                          null,
                          Math.max(0, extras.waitingHours - 1),
                        )
                      }
                      className="w-8 h-8 rounded-full bg-background1 border border-border1 flex items-center justify-center hover:border-main hover:text-main transition-all cursor-pointer shadow-sm disabled:opacity-20"
                      disabled={extras.waitingHours === 0}
                    >
                      <VscDash className="text-lg" />
                    </button>
                    <span className="font-black text-lg w-6 text-center text-main">
                      {extras.waitingHours}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateExtra(
                          "waitingHours",
                          null,
                          extras.waitingHours + 1,
                        )
                      }
                      className="w-8 h-8 rounded-full bg-main text-white flex items-center justify-center hover:bg-main/90 transition-all cursor-pointer shadow-lg"
                    >
                      <VscAdd className="text-lg" />
                    </button>
                  </div>
                </div>
              </div>
              {/* Customer Notes */}
              <div className="mt-6 w-full md:w-auto md:min-w-[400px]">
                <textarea
                  value={notes}
                  placeholder="Notes...."
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-[65px] bg-background2/40 border border-border1 rounded-2xl p-4 text-foreground1 placeholder:text-foreground2 focus:border-main focus:ring-1 focus:ring-main outline-none transition-all resize-none"
                />
              </div>

              {/* Submit Button Section */}
              <div className="flex flex-col md:flex-row items-center md:items-end gap-4 mt-4">
                <button
                  type="submit"
                  onClick={() => {
                    if (typeof window !== "undefined" && window.gtag) {
                      window.gtag("event", "click_submit_booking", {
                        event_category: "engagement",
                        event_label: "Submit Booking Form Button",
                      });
                    }
                  }}
                  className="flex-1 px-4 w-fit bg-main hover:bg-main/90 hover:scale-[1.01] active:scale-[0.99] text-white font-bold py-3 rounded-2xl shadow-lg shadow-main/20 flex items-center justify-center gap-2 transition-all text-lg"
                >
                  {labels.submitButton}
                  <VscChevronRight className="text-xl" />
                </button>
                <button
                  type="button"
                  onClick={handleClearForm}
                  className="md:w-auto px-4 py-5 font-black uppercase text-xs tracking-widest text-red-500 transition-colors cursor-pointer"
                >
                  {labels.clearButton}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
      {/* Map Section Wrapper to control flex ratio */}
      {showMap && (
        <div className="md:flex-1 w-full animate-in fade-in slide-in-from-right-5 duration-700">
          <TripMapSection
            origin={from}
            destination={destination}
            onRouteCalculated={handleRouteCalculated}
          />
        </div>
      )}
    </div>
  );
};

export default React.memo(TripBookingForm);
