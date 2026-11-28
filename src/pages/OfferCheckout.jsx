import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { VscArrowLeft, VscMail, VscPerson, VscLock } from "react-icons/vsc";
import { HiOutlineCheckCircle } from "react-icons/hi";
import CustomPhoneInput from "../components/common/CustomPhoneInput";
import { validatePhoneLength } from "../utils/phoneValidation";
import { generateBookingId } from "../utils/bookingUtils";
import visaLogo from "../assets/imgs/footer/visa.svg";
import mcLogo from "../assets/imgs/footer/mc.svg";
import SEO from "../components/seo/SEO";

const OfferCheckout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const checkoutData = location.state;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countryCode, setCountryCode] = useState("eg");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState(null);
  const [, setMethods] = useState([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(null);
  const [methodsLoading, setMethodsLoading] = useState(true);

  useEffect(() => {
    // If no offer data, send back to home
    if (!checkoutData || !checkoutData.offer) {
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
        const methodsList = res.data?.data || res.data?.methods || res.data || [];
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

  if (!checkoutData || !checkoutData.offer) return null;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Valid email is required";
    if (!formData.phone || !validatePhoneLength(formData.phone, phoneCountry))
      newErrors.phone = "Valid phone number is required";
    if (!selectedPaymentMethodId)
      newErrors.payment = "Please select a payment method";
    if (!agreedToTerms)
      newErrors.terms = "You must agree to the Terms and Conditions";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = async () => {
    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    setGeneralError("");

    try {
      const bookingId = generateBookingId();
      const API_BASE = import.meta.env.DEV
        ? ""
        : import.meta.env.VITE_BACKEND_URL;

      const fullBookingData = {
        bookingId,
        bookingType: "offer",
        offerId: checkoutData.offer.id,
        offerTitle: checkoutData.offer.title,
        priceTotal: checkoutData.bookingDetails.totalPrice,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        selectedDate: checkoutData.bookingDetails.date,
        tickets: checkoutData.bookingDetails.tickets,
        extras: checkoutData.bookingDetails.extras || [],
        waitHours: checkoutData.bookingDetails.waitHours || 0,
        pricePerHour: checkoutData.bookingDetails.pricePerHour || 0,
        people: checkoutData.bookingDetails.totalTickets,
        pickupLocation: checkoutData.bookingDetails.pickupLocation,
        dropoffLocation: checkoutData.bookingDetails.dropoffLocation || null,
        pickupTime: checkoutData.bookingDetails.pickupTime,
        notes: formData.notes,
        cancellationPolicy: checkoutData.offer.cancellation ? [checkoutData.offer.cancellation] : [],
        includedInPrice: checkoutData.offer.included || [],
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
        title={`Checkout: ${checkoutData.offer.title} | Airport Transfer Egypt`}
        description={`Complete your booking securely for ${checkoutData.offer.title}.`}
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

      <div className="container mx-auto px-4 max-w-6xl">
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
              <h2 className="text-2xl font-black text-foreground1 mb-8 flex items-center gap-3 border-b border-border1 pb-6">
                <span className="w-10 h-10 rounded-xl bg-main text-white flex items-center justify-center text-lg shadow-lg shadow-main/20">
                  1
                </span>
                Contact Details
              </h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-xl z-10" />
                    <input
                      type="text"
                      className={`w-full bg-background2 text-foreground1 border ${
                        errors.fullName ? "border-red-500" : "border-border1"
                      } rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all`}
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName)
                          setErrors({ ...errors, fullName: null });
                      }}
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
                        className={`w-full bg-background2 text-foreground1 border ${
                          errors.email ? "border-red-500" : "border-border1"
                        } rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all`}
                        placeholder="example@mail.com"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email)
                            setErrors({ ...errors, email: null });
                        }}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1 font-medium pl-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    
                    <CustomPhoneInput
                      countryCode={countryCode}
                      value={formData.phone}
                      onChange={(phone, countryDataFromInput) => {
                        setFormData({ ...formData, phone });
                        setPhoneCountry(countryDataFromInput || null);
                        if (errors.phone) setErrors({ ...errors, phone: null });
                      }}
                      inputStyles={phoneInputStyles}
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1 font-medium pl-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    className="w-full bg-background2 text-foreground1 border border-border1 rounded-2xl py-4 px-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all min-h-[120px] resize-none"
                    placeholder="Anything else we should know? (e.g., child seat ages, special requirements, etc.)"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Payment method is auto-selected in background */}

            <div className="bg-background1 border border-border1 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <div 
                className="flex items-start gap-4 cursor-pointer group select-none" 
                onClick={() => setAgreedToTerms(!agreedToTerms)}
              >
                <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                  agreedToTerms ? "bg-main border-main shadow-lg shadow-main/20" : "border-border1 group-hover:border-main/50"
                }`}>
                  {agreedToTerms && <HiOutlineCheckCircle className="text-white text-lg" />}
                </div>
                <div className="flex-1 text-sm text-foreground2 leading-relaxed">
                  I agree to the{" "}
                  <span className="text-main font-bold hover:underline">Terms & Conditions</span>,{" "}
                  <span className="text-main font-bold hover:underline">Privacy Policy</span>, 
                  and confirm that I have reviewed the cancellation policy.
                </div>
              </div>
              {errors.terms && (
                <p className="text-red-500 text-sm font-medium ml-10">
                  {errors.terms}
                </p>
              )}

              {generalError && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold flex items-center gap-3">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    {generalError}
                  </div>
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={isSubmitting || !agreedToTerms || !selectedPaymentMethodId}
                className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl flex items-center justify-center gap-3 transition-all ${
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
                  : `Pay $${(Number(checkoutData.bookingDetails.totalPrice) || 0).toFixed(2)} Now`}
              </button>

              <div className="flex flex-col items-center gap-3 pt-4 border-t border-border1/50">
                <div className="flex gap-4 items-center opacity-60 transition-all">
                  <img src={visaLogo} alt="Visa" className="h-6 object-contain" />
                  <img src={mcLogo} alt="Mastercard" className="h-6 object-contain" />
                </div>
                <p className="text-center text-[10px] text-foreground2 uppercase font-bold tracking-widest">
                  Secure encrypted payment via PayTabs
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 animate-in fade-in slide-in-from-right-5 duration-700">
            <div className="sticky top-24 bg-background1 border border-border1 rounded-3xl p-6 shadow-xl">
              <h3 className="text-xl font-black text-foreground1 mb-6 border-b border-border1 pb-4">
                Booking Summary
              </h3>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-xs font-bold text-foreground2 uppercase tracking-wider mb-1">
                    Offer
                  </p>
                  <p className="font-bold text-foreground1 line-clamp-2">
                    {checkoutData.offer.title}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-foreground2 uppercase tracking-wider mb-1">
                      Date
                    </p>
                    <p className="font-bold text-foreground1">
                      {checkoutData.bookingDetails.date}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground2 uppercase tracking-wider mb-1">
                      Tickets
                    </p>
                    <p className="font-bold text-foreground1">
                      {checkoutData.bookingDetails.totalTickets} Persons
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 pt-4 border-t border-border1/50">
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-foreground2 uppercase tracking-wider">
                      Pickup Time
                    </p>
                    <p className="font-bold text-foreground1 text-sm">
                      {checkoutData.bookingDetails.pickupTime}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-foreground2 uppercase tracking-wider">
                      Pickup Location
                    </p>
                    <p className="font-bold text-foreground1 text-sm line-clamp-2">
                      {checkoutData.bookingDetails.pickupLocation?.label || checkoutData.bookingDetails.pickupLocation}
                    </p>
                  </div>
                  {checkoutData.bookingDetails.dropoffLocation && (
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold text-foreground2 uppercase tracking-wider">
                        Drop-off Location
                      </p>
                      <p className="font-bold text-foreground1 text-sm line-clamp-2">
                        {checkoutData.bookingDetails.dropoffLocation?.label || checkoutData.bookingDetails.dropoffLocation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border1/50 space-y-2">
                  {checkoutData.bookingDetails.tickets.map((t, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <div className="text-foreground2 flex items-center flex-wrap gap-1">
                        <span>{t.label} x {t.quantity}</span>
                        {t.price && Number(t.price) > 0 && !isNaN(Number(t.price)) && (
                          <span className="text-[12px] text-green-500 font-bold ml-1">
                            (${Number(t.price).toFixed(2)})
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-foreground1">
                        {(!t.price || Number(t.price) === 0 || isNaN(Number(t.price))) 
                          ? "Free" 
                          : `$${(Number(t.price) * t.quantity).toFixed(2)}`}
                      </span>
                    </div>
                  ))}

                  {/* Selected Extras */}
                  {checkoutData.bookingDetails.extras?.length > 0 && (
                    <div className="pt-2 mt-2 border-t border-border1/30 space-y-2">
                      <p className="text-xs font-bold text-foreground2 uppercase tracking-tighter">
                        Enhancements
                      </p>
                      {checkoutData.bookingDetails.extras.map((extra, idx) => (
                        <div key={`extra-${idx}`} className="flex justify-between items-center text-sm">
                          <div className="text-foreground2 flex items-center flex-wrap gap-1 italic">
                            <span>{extra.label} {extra.quantity > 1 ? `x ${extra.quantity}` : ""}</span>
                            {extra.price && Number(extra.price) > 0 && !isNaN(Number(extra.price)) && (
                              <span className="text-[12px] text-green-500 font-bold ml-1 not-italic">
                                (${Number(extra.price).toFixed(2)})
                              </span>
                            )}
                          </div>
                          <span className="font-bold text-foreground1">
                            {(!extra.price || Number(extra.price) === 0 || isNaN(Number(extra.price)))
                              ? "Free"
                              : `+$${(Number(extra.price) * (extra.quantity || 1)).toFixed(2)}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Wait Hours */}
                  {checkoutData.bookingDetails.waitHours > 0 && (
                    <div className="pt-2 mt-2 border-t border-border1/30 space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <div className="text-foreground2 flex items-center flex-wrap gap-1 italic">
                          <span>Wait time (By hour) x {checkoutData.bookingDetails.waitHours}</span>
                          {checkoutData.bookingDetails.pricePerHour > 0 && (
                            <span className="text-[12px] text-green-500 font-bold ml-1 not-italic">
                              (${Number(checkoutData.bookingDetails.pricePerHour).toFixed(2)})
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-foreground1">
                          +${(checkoutData.bookingDetails.waitHours * checkoutData.bookingDetails.pricePerHour).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-6 border-t border-dashed border-border1/50">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm font-bold text-foreground2 uppercase tracking-wider mb-1">
                      Total Due
                    </p>
                    <p className="text-xs text-foreground2">
                      Includes taxes & fees
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-main">
                      ${(Number(checkoutData.bookingDetails.totalPrice) || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Cancellation Policy */}
              {!checkoutData.offer.hideCancellation && checkoutData.offer.cancellation && (
                <div className="mt-6 pt-5 border-t border-border1/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-main/10 flex items-center justify-center text-main flex-shrink-0">
                    <HiOutlineCheckCircle className="text-lg" />
                  </div>
                  <div>
                    <p className="text-foreground1 font-bold text-xs uppercase tracking-wider mb-1">
                      {checkoutData.offer.cancellationTitle || "Free Cancellation"}
                    </p>
                    <p className="text-foreground2 text-[11px] leading-relaxed">
                      {checkoutData.offer.cancellation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default OfferCheckout;

