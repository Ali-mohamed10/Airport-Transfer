import { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import SEO from "../components/seo/SEO";
import { VscArrowLeft, VscMail, VscPerson, VscLock } from "react-icons/vsc";
import {
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from "react-icons/hi";
import CustomPhoneInput from "../components/common/CustomPhoneInput";
import { validatePhoneLength } from "../utils/phoneValidation";
import { generateBookingId } from "../utils/bookingUtils";
import { db } from "../config/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import Loader from "../components/Loader";
import { getCheckoutSettings } from "../services/checkoutService";
import visaLogo from "../assets/imgs/footer/visa.svg";
import mcLogo from "../assets/imgs/footer/mc.svg";
import TripSummary from "../components/Booking/TripSummary";

const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const checkoutData = location.state;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countryCode, setCountryCode] = useState("eg");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState(null);

  const [methods, setMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(null);
  const [methodsLoading, setMethodsLoading] = useState(true);

  const [settings, setSettings] = useState(null);
  const [ setSettingsLoading] = useState(true);

  useEffect(() => {
    // If no vehicle selected, send back to search
    if (!checkoutData || !checkoutData.selectedVehicle) {
      navigate("/");
    }
  }, [checkoutData, navigate]);

  // Country Auto Detection
  useEffect(() => {
    const detectCountry = async () => {
      try {
        const { data } = await axios.get("https://ipapi.co/json");
        if (data?.country_code) {
          setCountryCode(data.country_code.toLowerCase());
        }
      } catch (error) {
        console.warn("Country detection failed, falling back to EG", error);
      }
    };
    detectCountry();
  }, []);

  useEffect(() => {
    const fetchMethods = async () => {
      try {
        const API_BASE = import.meta.env.DEV
          ? ""
          : import.meta.env.VITE_BACKEND_URL;
        const res = await axios.get(`${API_BASE}/api/fawaterk/get-methods`);
        const methodsList =
          res.data?.data || res.data?.methods || res.data || [];
        setMethods(methodsList);

        // Automatically select the card method
        const cardMethod = methodsList.find((m) => {
          const name = m.name_en?.toLowerCase() || "";
          return (
            name.includes("card") ||
            name.includes("visa") ||
            name.includes("mastercard")
          );
        });
        if (cardMethod) {
          setSelectedPaymentMethodId(cardMethod.paymentId);
        }
      } catch (err) {
        console.error("Failed to fetch methods:", err);
      } finally {
        setMethodsLoading(false);
      }
    };
    fetchMethods();
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const data = await getCheckoutSettings();
      setSettings(data);
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setSettingsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const phoneInputStyles = useMemo(
    () => ({
      container: "phone-input-container",
      input: `!w-full !bg-background2 !border ${errors.phone ? "!border-red-500" : "!border-border1"} !rounded-2xl !py-7 !pl-16 !pr-4 !outline-none focus-within:!border-main !transition-all !text-foreground1 !text-base`,
      button: "!bg-transparent !border-none !left-2 !top-1/2 !-translate-y-1/2",
      dropdown:
        "!bg-background1 !border-border1 !text-foreground1 !rounded-xl !shadow-2xl !mt-2 !scrollbar-hide !z-50",
      search:
        "!bg-background2 !border-border1 !text-foreground1 !mx-2 !my-1 !rounded-lg",
    }),
    [errors.phone],
  );

  if (!checkoutData) return <Loader />;

  const { selectedVehicle, distanceKm, durationText, bookingData } =
    checkoutData;

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.match(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/))
      newErrors.email = "Invalid email format";
    if (!formData.phone || !validatePhoneLength(formData.phone, phoneCountry))
      newErrors.phone = "Please enter a valid phone number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneChange = (value, countryDataFromInput) => {
    const formattedPhone = value.startsWith("+") ? value : `+${value}`;
    setFormData((prev) => ({ ...prev, phone: formattedPhone }));
    setPhoneCountry(countryDataFromInput || null);
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;
    if (!selectedPaymentMethodId) {
      setGeneralError("Please select a payment method.");
      return;
    }

    setIsSubmitting(true);

    try {
      // --- ANTI-OVERBOOKING CHECK ---
      const vehicleRef = doc(db, "vehicleTypes", selectedVehicle.id);
      const vehicleSnap = await getDoc(vehicleRef);

      if (vehicleSnap.exists()) {
        const vehicleData = vehicleSnap.data();
        const totalUnits = vehicleData.totalUnits || 1;
        const bufferHours = vehicleData.availabilityBufferHours ?? 4;

        // Fetch existing bookings for this vehicle
        const bookingsQuery = query(
          collection(db, "bookings"),
          where("vehicleType", "==", selectedVehicle.name),
          where("paymentStatus", "==", "paid"),
        );
        const bookingsSnap = await getDocs(bookingsQuery);

        const currentPickupTimeStr = `${bookingData.pickupDate}T${bookingData.pickupTime}`;
        const currentPickupDateObj = new Date(currentPickupTimeStr).getTime();

        let activeUnits = 0;

        bookingsSnap.docs.forEach((bDoc) => {
          const b = bDoc.data();
          const existingPickupTimeStr = `${b.pickupDate}T${b.pickupTime}`;
          const existingPickupDateObj = new Date(
            existingPickupTimeStr,
          ).getTime();

          if (!isNaN(currentPickupDateObj) && !isNaN(existingPickupDateObj)) {
            const blockedStart =
              existingPickupDateObj - bufferHours * 60 * 60 * 1000;
            const blockedEnd =
              existingPickupDateObj + bufferHours * 60 * 60 * 1000;

            if (
              currentPickupDateObj >= blockedStart &&
              currentPickupDateObj <= blockedEnd
            ) {
              activeUnits++;
            }
          }
        });

        const availableUnits = totalUnits - activeUnits;
        if (availableUnits <= 0) {
          setGeneralError(
            "This vehicle is no longer available for the selected time.",
          );
          setIsSubmitting(false);
          return;
        }
      }
      // --- END ANTI-OVERBOOKING CHECK ---

      const bookingId = generateBookingId();
      const API_BASE = import.meta.env.DEV
        ? ""
        : import.meta.env.VITE_BACKEND_URL;

      const fullBookingData = {
        ...bookingData,
        bookingId,
        vehicleType: selectedVehicle.name,
        basePrice: selectedVehicle.priceTotal,
        priceTotal: selectedVehicle.totalWithWait || selectedVehicle.priceTotal,
        distanceKm,
        durationText,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        maxLuggage: selectedVehicle.maxLuggage,
        totalLuggage:
          (bookingData?.luggage?.small || 0) +
          (bookingData?.luggage?.medium || 0) +
          (bookingData?.luggage?.large || 0),
        maxWaitMinutes: selectedVehicle.maxWaitMinutes,
        extraWaitingHours: selectedVehicle.extraWaitingHours || 0,
        extraWaitingCost: selectedVehicle.extraWaitingCost || 0,
        extras: selectedVehicle.extras || {},
        extrasCost: selectedVehicle.extrasCost || 0,
        extrasSummary: selectedVehicle.extrasSummary || [],
        cancellationPolicy:
          Array.isArray(selectedVehicle?.cancellationPolicy) &&
          selectedVehicle.cancellationPolicy.length > 0
            ? selectedVehicle.cancellationPolicy
            : Array.isArray(settings?.cancellationPolicy) &&
                settings.cancellationPolicy.length > 0
              ? settings.cancellationPolicy
              : [],
        includedInPrice:
          Array.isArray(selectedVehicle?.includedInPrice) &&
          selectedVehicle.includedInPrice.length > 0
            ? selectedVehicle.includedInPrice
            : Array.isArray(settings?.includedInPrice) &&
                settings.includedInPrice.length > 0
              ? settings.includedInPrice
              : [],
      };

      localStorage.setItem("temp_booking", JSON.stringify(fullBookingData));

      const { data } = await axios.post(
        `${API_BASE}/api/fawaterk/execute-payment`,
        {
          bookingData: fullBookingData,
          payment_method_id: selectedPaymentMethodId,
        },
      );

      if (data.redirectTo) {
        window.location.href = data.redirectTo;
      } else {
        throw new Error(data.message || "Payment initiation failed");
      }
    } catch (error) {
      console.error("Payment Error:", error);
      const message =
        error?.response?.data?.error || "Payment failed. Please try again.";
      setGeneralError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO 
        title="Checkout | Airport Transfer Egypt"
        description="Complete your airport transfer booking securely. Fast and reliable chauffeur service."
      />
      <div className="min-h-screen bg-background2 py-10">
      <style>{`
        .phone-input-container .react-tel-input .country-list {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .phone-input-container .react-tel-input .country-list::-webkit-scrollbar {
          display: none;
        }
        .phone-input-container .react-tel-input .selected-flag {
          background: transparent !important;
          border-radius: 12px !important;
        }
      `}</style>

      <div className="container mx-auto px-4 max-w-5xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-foreground1 font-semibold hover:text-main transition-all mb-8 animate-in fade-in slide-in-from-left-5 duration-500 hover:gap-3"
        >
          <VscArrowLeft className="text-xl" />
          Modify Selection
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
            <div className="bg-background1 border border-border1 rounded-3xl p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-foreground1 mb-6 flex items-center gap-2">
                <VscPerson className="text-main" />
                Passenger Details
              </h2>

              <form onSubmit={handlePayment} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-xl z-10" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className={`w-full bg-background2 border ${errors.fullName ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-foreground1`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1 font-medium pl-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <VscMail className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-xl z-10" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="example@mail.com"
                        className={`w-full bg-background2 border ${errors.email ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-foreground1`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1 font-medium pl-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <CustomPhoneInput
                    countryCode={countryCode}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    error={errors.phone}
                    inputStyles={phoneInputStyles}
                  />
                </div>

                {/* Payment method is now auto-selected as Card */}
                <div className="hidden">
                  {methods.map((method) => (
                    <input
                      key={method.paymentId}
                      type="radio"
                      name="paymentMethod"
                      value={method.paymentId}
                      checked={selectedPaymentMethodId === method.paymentId}
                      readOnly
                    />
                  ))}
                </div>

                {generalError && (
                  <div className="overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold flex items-center gap-3">
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                      {generalError}
                    </div>
                  </div>
                )}

                <div
                  className="flex items-start gap-3 mb-6 group cursor-pointer"
                  onClick={() => setAgreedToTerms(!agreedToTerms)}
                >
                  <div
                    className={`mt-1 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${agreedToTerms ? "bg-main border-main" : "border-border1 group-hover:border-main/50"}`}
                  >
                    {agreedToTerms && (
                      <HiOutlineCheckCircle className="text-white text-xs" />
                    )}
                  </div>
                  <label className="text-[11px] md:text-sm text-foreground2 cursor-pointer font-medium select-none leading-relaxed">
                    I agree to the{" "}
                    <span className="text-main font-bold">
                      Terms & Conditions
                    </span>{" "}
                    and have read the{" "}
                    <span className="text-main font-bold">
                      Cancellation Policy
                    </span>{" "}
                    mentioned below.
                  </label>
                </div>

                <button
                  disabled={
                    isSubmitting || !agreedToTerms || !selectedPaymentMethodId
                  }
                  type="submit"
                  className={`w-full font-black py-5 rounded-2xl shadow-xl flex items-center justify-center gap-3 transition-all ${
                    agreedToTerms && selectedPaymentMethodId
                      ? "bg-main hover:bg-main/90 text-white shadow-main/20 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                      : "bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed shadow-none"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5" />
                  ) : (
                    <VscLock className="text-xl" />
                  )}
                  {isSubmitting
                    ? "Initiating Secure Payment..."
                    : !selectedPaymentMethodId && methodsLoading
                      ? "Preparing Payment..."
                      : `Pay $${(selectedVehicle.totalWithWait || selectedVehicle.priceTotal).toFixed(2)} Now`}
                </button>

                <div className="flex flex-col items-center gap-3">
                  <div className="flex gap-4 items-center opacity-60">
                    <img
                      src={visaLogo}
                      alt="Visa"
                      className="h-6 object-contain"
                    />
                    <img
                      src={mcLogo}
                      alt="Mastercard"
                      className="h-6 object-contain"
                    />
                  </div>
                  <p className="text-center text-[10px] text-foreground2 uppercase font-bold tracking-widest">
                    Secure encrypted payment via PayTabs
                  </p>
                </div>

                {/* Policies & Included Services */}
                <div className="mt-10 pt-8 border-t border-border1/50 relative">
                  {/* {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setIsEditModalOpen(true)}
                        className="absolute -top-4 right-0 p-2 bg-main text-white rounded-xl shadow-lg hover:scale-110 transition-transform z-10 cursor-pointer flex items-center gap-2 font-bold text-xs"
                      >
                        <HiOutlinePencilAlt className="text-lg" />
                        Edit Policies
                      </button>
                    )} */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <h4 className="flex items-center gap-2 text-sm font-black text-foreground1 uppercase tracking-wider">
                        <HiOutlineInformationCircle className="text-main text-lg" />
                        Cancellation policy
                      </h4>
                      <ul className="space-y-2">
                        {(Array.isArray(selectedVehicle?.cancellationPolicy) &&
                        selectedVehicle.cancellationPolicy.length > 0
                          ? selectedVehicle.cancellationPolicy
                          : Array.isArray(settings?.cancellationPolicy) &&
                              settings.cancellationPolicy.length > 0
                            ? settings.cancellationPolicy
                            : [
                                settings?.cancellationPolicy ||
                                  "Free cancellation up to 24 hours before your scheduled pickup time.",
                              ]
                        ).map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-sm text-foreground2 font-medium"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-main mt-1.5 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h4 className="flex items-center gap-2 text-sm font-black text-foreground1 uppercase tracking-wider">
                        <HiOutlineCheckCircle className="text-green-500 text-lg" />
                        Included in the price
                      </h4>
                      <ul className="space-y-2">
                        {(Array.isArray(selectedVehicle?.includedInPrice) &&
                        selectedVehicle.includedInPrice.length > 0
                          ? selectedVehicle.includedInPrice
                          : Array.isArray(settings?.includedInPrice) &&
                              settings.includedInPrice.length > 0
                            ? settings.includedInPrice
                            : [
                                "All-inclusive price (Fuels, Tolls, Taxes)",
                                "Meet & Greet service",
                                "60 mins free waiting time",
                              ]
                        ).map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-sm text-foreground2 font-medium"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-main mt-1.5 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6 animate-in fade-in slide-in-from-right-5 duration-700">
            <TripSummary
              selectedVehicle={selectedVehicle}
              bookingData={bookingData}
            />
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default CheckoutPage;
