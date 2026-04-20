import { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { VscArrowLeft, VscMail, VscPerson, VscLock } from "react-icons/vsc";
import { HiOutlinePencilAlt, HiOutlineCheckCircle, HiOutlineInformationCircle } from "react-icons/hi";
import CustomPhoneInput from "../components/common/CustomPhoneInput";
import { generateBookingId } from "../utils/bookingUtils";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { getCheckoutSettings } from "../services/checkoutService";
import CheckoutEditModal from "../components/admin/CheckoutEditModal";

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
  
  const { isAdmin } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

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

  if (!checkoutData) return <Loader />;

  const { selectedVehicle, distanceKm, durationText, bookingData } = checkoutData;

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/))
      newErrors.email = "Invalid email format";
    if (!formData.phone || formData.phone.length < 8)
      newErrors.phone = "Please enter a valid phone number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneChange = (value) => {
    const formattedPhone = value.startsWith("+") ? value : `+${value}`;
    setFormData((prev) => ({ ...prev, phone: formattedPhone }));
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;

    setIsSubmitting(true);
    const bookingId = generateBookingId();

    try {
      const API_BASE = import.meta.env.VITE_BACKEND_URL;

      const fullBookingData = {
        ...bookingData,
        bookingId,
        vehicleType: selectedVehicle.name,
        priceTotal: selectedVehicle.priceTotal,
        distanceKm,
        durationText,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        maxLuggage: selectedVehicle.maxLuggage,
        totalLuggage: (bookingData?.luggage?.small || 0) + (bookingData?.luggage?.medium || 0) + (bookingData?.luggage?.large || 0),
        maxWaitMinutes: selectedVehicle.maxWaitMinutes,
        extraWaitingHours: selectedVehicle.extraWaitingHours || 0,
        extraWaitingCost: selectedVehicle.extraWaitingCost || 0,
        extras: selectedVehicle.extras || {},
        extrasCost: selectedVehicle.extrasCost || 0,
        extrasSummary: selectedVehicle.extrasSummary || [],
      };

      const finalAmount = selectedVehicle.totalWithWait || selectedVehicle.priceTotal;

      localStorage.setItem("temp_booking", JSON.stringify(fullBookingData));

      const { data } = await axios.post(`${API_BASE}/api/create-payment`, {
        amount: finalAmount,
        customerName: formData.fullName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        bookingTempData: {
          description: `Airport Transfer - ${bookingData?.from?.address || "Pickup"} to ${bookingData?.destination?.address || "Destination"}`,
          bookingId: bookingId,
        },
      });

      if (data.success && data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        throw new Error(data.message || "Payment initiation failed");
      }
    } catch (error) {
      console.error("Payment Error:", error);
      const message = error?.response?.data?.error || "Payment failed. Please try again.";
      setGeneralError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const phoneInputStyles = useMemo(
    () => ({
      container: "phone-input-container",
      input: `!w-full !bg-background2 !border ${errors.phone ? "!border-red-500" : "!border-border1"} !rounded-2xl !py-7 !pl-16 !pr-4 !outline-none focus-within:!border-main !transition-all !text-foreground1 !text-base`,
      button: "!bg-transparent !border-none !left-2 !top-1/2 !-translate-y-1/2",
      dropdown: "!bg-background1 !border-border1 !text-foreground1 !rounded-xl !shadow-2xl !mt-2 !scrollbar-hide",
      search: "!bg-background2 !border-border1 !text-foreground1 !mx-2 !my-1 !rounded-lg",
    }),
    [errors.phone]
  );

  return (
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
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-foreground1 font-semibold hover:text-main transition-colors mb-8"
        >
          <VscArrowLeft className="text-xl" />
          Modify Selection
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-6"
          >
            <div className="bg-background1 border border-border1 rounded-3xl p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-foreground1 mb-6 flex items-center gap-2">
                <VscPerson className="text-main" />
                Passenger Details
              </h2>

              <form onSubmit={handlePayment} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">Full Name</label>
                  <motion.div whileFocus={{ scale: 1.01 }} className="relative">
                    <VscPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-xl z-10" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className={`w-full bg-background2 border ${errors.fullName ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main transition-all text-foreground1`}
                    />
                  </motion.div>
                  {errors.fullName && <p className="text-red-500 text-xs mt-1 font-medium pl-1">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">Email Address</label>
                    <motion.div whileFocus={{ scale: 1.01 }} className="relative">
                      <VscMail className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground2 text-xl z-10" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="example@mail.com"
                        className={`w-full bg-background2 border ${errors.email ? "border-red-500" : "border-border1"} rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main transition-all text-foreground1`}
                      />
                    </motion.div>
                    {errors.email && <p className="text-red-500 text-xs mt-1 font-medium pl-1">{errors.email}</p>}
                  </div>

                  <CustomPhoneInput
                    countryCode={countryCode}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    error={errors.phone}
                    inputStyles={phoneInputStyles}
                  />
                </div>

                <AnimatePresence>
                  {generalError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-sm font-bold flex items-center gap-3">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        {generalError}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  type="submit"
                  className="w-full bg-main hover:bg-main/90 text-white font-black py-5 rounded-2xl shadow-xl shadow-main/20 flex items-center justify-center gap-3 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5" />
                  ) : (
                    <VscLock className="text-xl" />
                  )}
                  {isSubmitting
                    ? "Initiating Secure Payment..."
                    : `Pay $${(selectedVehicle.totalWithWait || selectedVehicle.priceTotal).toFixed(2)} Now`}
                </motion.button>
                <p className="text-center text-[10px] text-foreground2 uppercase font-bold tracking-widest">
                  Secure encrypted payment via PayTabs
                </p>

                {/* Policies & Included Services */}
                <div className="mt-10 pt-8 border-t border-border1/50 relative">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(true)}
                      className="absolute -top-4 right-0 p-2 bg-main text-white rounded-xl shadow-lg hover:scale-110 transition-transform z-10 cursor-pointer flex items-center gap-2 font-bold text-xs"
                    >
                      <HiOutlinePencilAlt className="text-lg" />
                      Edit Policies
                    </button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <h4 className="flex items-center gap-2 text-sm font-black text-foreground1 uppercase tracking-wider">
                        <HiOutlineInformationCircle className="text-main text-lg" />
                        Cancellation policy
                      </h4>
                      <ul className="space-y-2">
                        {(Array.isArray(settings?.cancellationPolicy)
                          ? settings.cancellationPolicy
                          : [settings?.cancellationPolicy || "Free cancellation up to 24 hours before your scheduled pickup time."]
                        ).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-foreground2 font-medium">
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
                        {(settings?.includedInPrice || [
                          "All-inclusive price (Fuels, Tolls, Taxes)",
                          "Meet & Greet service",
                          "60 mins free waiting time"
                        ]).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-foreground2 font-medium">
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-background1 border border-border1 rounded-3xl p-6 shadow-xl sticky top-28">
              <h3 className="text-lg font-bold text-foreground1 mb-6 border-b border-border1 pb-4">Trip Summary</h3>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] text-foreground2 uppercase font-bold tracking-wider mb-2">Vehicle</p>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-12 bg-background2 rounded-xl p-2">
                      <img
                        src={selectedVehicle.imageBase64 || selectedVehicle.displayImage || selectedVehicle.images?.[0]}
                        alt={selectedVehicle.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="font-bold text-foreground1">{selectedVehicle.name}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-foreground2">From</span>
                    <span className="text-foreground1 font-semibold truncate max-w-[150px]">{bookingData?.from?.address}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-foreground2">To</span>
                    <span className="text-foreground1 font-semibold truncate max-w-[150px]">{bookingData?.destination?.address}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-foreground2">Passengers</span>
                    <span className="text-foreground1 font-semibold">{bookingData?.people}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-foreground2">Selected Luggage</span>
                    <span className="text-foreground1 font-semibold text-right">
                      <div>
                        {(bookingData?.luggage?.small || 0) + (bookingData?.luggage?.medium || 0) + (bookingData?.luggage?.large || 0)} Bags
                      </div>
                      <div className="text-xs text-foreground2 font-normal">
                        ({bookingData?.luggage?.small || 0}S, {bookingData?.luggage?.medium || 0}M, {bookingData?.luggage?.large || 0}L)
                      </div>
                    </span>
                  </div>

                  {/* Waiting Time Summary */}
                  {selectedVehicle.extraWaitingHours > 0 && (
                    <div className="flex justify-between items-center text-sm border-t border-border1/30 pt-2">
                      <span className="text-foreground2 flex flex-col">
                        Extra Waiting Time
                        <span className="text-sm italic">({selectedVehicle.extraWaitingHours} hours)</span>
                      </span>
                      <span className="text-green-600 font-bold">+ ${selectedVehicle.extraWaitingCost.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Extras Summary Line */}
                  {selectedVehicle.extrasSummary?.length > 0 && (
                    <div className="py-2 space-y-2 border-t border-border1/30">
                      <p className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">Selected Extras</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedVehicle.extrasSummary.map((extra, idx) => (
                          <span key={idx} className="bg-main/5 text-main text-[11px] font-bold px-3 py-1 rounded-lg border border-main/10">
                            {extra}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm font-bold py-2 border-y border-border1/50 my-2">
                    <span className="text-foreground1">Total Amount</span>
                    <span className="text-main text-xl font-black">${(selectedVehicle.totalWithWait || selectedVehicle.priceTotal).toFixed(2)} USD</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <CheckoutEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={settings}
        onUpdate={fetchSettings}
      />
    </div>
  );
};

export default CheckoutPage;
