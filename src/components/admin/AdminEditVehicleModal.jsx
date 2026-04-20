import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineX,
  HiOutlineCloudUpload,
  HiOutlineSave,
} from "react-icons/hi";
import { db } from "../../Firebase/firebase.config";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import StarRatingSelector from "../StarRatingSelector";
import VehiclePricingTiers from "./VehiclePricingTiers";

const AdminEditVehicleModal = ({ isOpen, onClose, vehicle }) => {
  const [formData, setFormData] = useState({
    name: "",
    pricePerKm: 0,
    minTripPrice: 0,
    refundHours: 24,
    maxPassengers: 0,
    maxLuggage: {
      small: 0,
      medium: 0,
      large: 0,
    },
    maxWaitMinutes: 0,
    waitingPricePerHour: 0,
    softDrinkIncluded: false,
    amenities: [],
    imageBase64: "",
    rating: 0,
    keywords: "",
    showCancellation: true,
  });
  const [pricingConfigs, setPricingConfigs] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPricing = async () => {
      if (vehicle?.id) {
        try {
          const { getDoc, doc } = await import("firebase/firestore");
          const pricingDoc = await getDoc(
            doc(db, "pricingConfigs", vehicle.id),
          );
          if (pricingDoc.exists()) {
            setPricingConfigs(pricingDoc.data().governorates || {});
          }
        } catch (err) {
          console.error("Error fetching pricing:", err);
        }
      }
    };

    if (vehicle) {
      console.log("Loading vehicle for edit:", vehicle);
      setFormData({
        name: vehicle.name || "",
        pricePerKm: Number(vehicle.pricePerKm || 0),
        minTripPrice: Number(vehicle.minTripPrice || 0),
        refundHours: Number(vehicle.refundHours || 24),
        maxPassengers: Number(vehicle.maxPassengers || 0),
        maxLuggage: {
          small: Number(vehicle.maxLuggage?.small || 0),
          medium: Number(vehicle.maxLuggage?.medium || 0),
          large: Number(vehicle.maxLuggage?.large || 0),
        },
        maxWaitMinutes: Number(vehicle.maxWaitMinutes || 0),
        waitingPricePerHour: Number(vehicle.waitingPricePerHour || 0),
        softDrinkIncluded:
          vehicle.softDrinkIncluded ?? vehicle.softDrink ?? false,
        amenities: vehicle.amenities || [],
        imageBase64:
          vehicle.imageBase64 || (vehicle.images && vehicle.images[0]) || "",
        rating: vehicle.rating || 0,
        keywords: vehicle.keywords ? vehicle.keywords.join(", ") : "",
        showCancellation: vehicle.showCancellation ?? true,
      });
      fetchPricing();
    }
  }, [vehicle]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = value;

    if (type === "checkbox") {
      newValue = checked;
    } else if (type === "number") {
      newValue = value === "" ? "" : parseFloat(value);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleAddAmenity = (val) => {
    if (!val || formData.amenities.includes(val)) return;
    setFormData((prev) => ({
      ...prev,
      amenities: [...prev.amenities, val],
    }));
  };

  const removeAmenity = (index) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index),
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await compressAndConvertToBase64(file);
        setFormData((prev) => ({ ...prev, imageBase64: base64 }));
        setError("");
      } catch (err) {
        setError(err.message || "Failed to process image");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!vehicle?.id) {
      setError("Critical error: Missing vehicle ID.");
      setLoading(false);
      return;
    }

    try {
      console.log("Attempting to update document:", vehicle.id);
      const vehicleRef = doc(db, "vehicleTypes", vehicle.id);

      const payload = {
        name: formData.name,
        pricePerKm: Number(formData.pricePerKm) || 0,
        minTripPrice: Number(formData.minTripPrice) || 0,
        refundHours: Number(formData.refundHours) || 24,
        maxPassengers: Number(formData.maxPassengers) || 0,
        maxLuggage: {
          small: Number(formData.maxLuggage.small) || 0,
          medium: Number(formData.maxLuggage.medium) || 0,
          large: Number(formData.maxLuggage.large) || 0,
        },
        maxWaitMinutes: Number(formData.maxWaitMinutes) || 0,
        waitingPricePerHour: Number(formData.waitingPricePerHour) || 0,
        amenities: formData.amenities,
        softDrinkIncluded: formData.amenities.some((a) =>
          a.toLowerCase().includes("soft drink"),
        ),
        softDrink: formData.amenities.some((a) =>
          a.toLowerCase().includes("soft drink"),
        ), // Compatibility
        imageBase64: formData.imageBase64,
        rating: Number(formData.rating) || 0,
        keywords: formData.keywords
          ? formData.keywords
              .split(",")
              .map((k) => k.trim())
              .filter((k) => k.length > 0)
              .slice(0, 10)
          : [],
        showCancellation: formData.showCancellation ?? true,
        updatedAt: serverTimestamp(),
      };

      // Add images array if base64 exists for backward compatibility
      if (formData.imageBase64) {
        payload.images = [formData.imageBase64];
      }

      console.log("Final update payload:", payload);

      await updateDoc(vehicleRef, payload);

      // Save pricing config
      const { setDoc, doc: fireDoc } = await import("firebase/firestore");
      await setDoc(
        fireDoc(db, "pricingConfigs", vehicle.id),
        {
          governorates: pricingConfigs,
          updatedAt: serverTimestamp(),
          vehicleId: vehicle.id,
        },
        { merge: true },
      );

      console.log("Update successful!");
      onClose();
    } finally {
      setLoading(false);
    }
  };
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Vehicle Type
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-background2 rounded-full text-foreground2 transition-colors cursor-pointer"
            >
              <HiOutlineX className="text-xl" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 overflow-y-auto max-h-[80vh]"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Image Upload Area */}
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-foreground2 mb-3">
                  Vehicle Image
                </label>
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="w-full md:w-48 h-48 bg-background2/50 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-border1">
                    {formData.imageBase64 ? (
                      <img
                        src={formData.imageBase64}
                        alt="Preview"
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <HiOutlineCloudUpload className="text-4xl text-foreground2 opacity-20" />
                    )}
                  </div>
                  <div className="flex-1 w-full">
                    <input
                      type="file"
                      id="image-upload"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="image-upload"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-main text-white font-bold rounded-xl cursor-pointer hover:bg-main/90 transition-all mb-2"
                    >
                      <HiOutlineCloudUpload />
                      Change Image
                    </label>
                    <p className="text-[10px] text-foreground2 italic">
                      Recommended: WebP or PNG under 300KB
                    </p>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Vehicle Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
              </div>

              {/* Minimum Trip Price */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Minimum Trip Price ($)
                </label>
                <input
                  type="number"
                  name="minTripPrice"
                  value={formData.minTripPrice}
                  onChange={handleChange}
                  placeholder="0"
                  required
                  min="0"
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
              </div>

              {/* Price */}
              <div className="space-y-4 md:col-span-2">
                <h3 className="text-md font-bold text-foreground1 border-b border-border1 pb-2">
                  Pricing by Governorate & Tiers
                </h3>
                <VehiclePricingTiers 
                  pricingConfigs={pricingConfigs}
                  setPricingConfigs={setPricingConfigs}
                />
              </div>

              {/* Refund Hours */}
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-foreground2">
                    Cancellation Limit (Hours)
                  </label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="showCancellation"
                      checked={formData.showCancellation}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-background2 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main border border-border1"></div>
                    <span className="ml-3 text-xs font-bold text-foreground2">
                      {formData.showCancellation ? "On" : "Off"}
                    </span>
                  </label>
                </div>
                <input
                  type="number"
                  name="refundHours"
                  value={formData.refundHours}
                  onChange={handleChange}
                  required
                  disabled={!formData.showCancellation}
                  className={`w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none transition-opacity ${
                    !formData.showCancellation ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                />
              </div>

              {/* Passengers */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Passengers
                </label>
                <input
                  type="number"
                  name="maxPassengers"
                  value={formData.maxPassengers}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
              </div>

              {/* Luggage (S, M, L) */}
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 bg-background2/50 p-4 rounded-2xl border border-border1/50">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-foreground2 uppercase tracking-widest">
                    Max Small (S)
                  </label>
                  <input
                    type="number"
                    value={formData.maxLuggage.small}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxLuggage: {
                          ...formData.maxLuggage,
                          small:
                            e.target.value === ""
                              ? ""
                              : parseFloat(e.target.value),
                        },
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 bg-background1 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-foreground2 uppercase tracking-widest">
                    Max Medium (M)
                  </label>
                  <input
                    type="number"
                    value={formData.maxLuggage.medium}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxLuggage: {
                          ...formData.maxLuggage,
                          medium:
                            e.target.value === ""
                              ? ""
                              : parseFloat(e.target.value),
                        },
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 bg-background1 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-foreground2 uppercase tracking-widest">
                    Max Large (L)
                  </label>
                  <input
                    type="number"
                    value={formData.maxLuggage.large}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxLuggage: {
                          ...formData.maxLuggage,
                          large:
                            e.target.value === ""
                              ? ""
                              : parseFloat(e.target.value),
                        },
                      })
                    }
                    required
                    className="w-full px-4 py-2.5 bg-background1 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none text-sm"
                  />
                </div>
              </div>

              {/* Max Wait */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Max Wait (Minutes)
                </label>
                <input
                  type="number"
                  name="maxWaitMinutes"
                  value={formData.maxWaitMinutes}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
              </div>

              {/* Waiting Price */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Waiting Price (per Hour $)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="waitingPricePerHour"
                  value={formData.waitingPricePerHour}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
              </div>

              {/* Dynamic Amenities */}
              <div className="md:col-span-2 space-y-3">
                <label className="text-sm font-bold text-foreground2">
                  Vehicle Amenities & Freebies
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.amenities.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-main/10 text-main text-xs font-bold rounded-lg flex items-center gap-2 group"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => removeAmenity(idx)}
                        className="text-main/40 hover:text-red-500 cursor-pointer"
                      >
                        <HiOutlineX size={14} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Free Wifi, bottled water..."
                    className="flex-1 px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddAmenity(e.target.value);
                        e.target.value = "";
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      const input = e.currentTarget.previousSibling;
                      handleAddAmenity(input.value);
                      input.value = "";
                    }}
                    className="px-6 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 font-bold hover:bg-background1 transition-all text-sm cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <p className="text-[10px] text-foreground2 italic">
                  Press Enter or click Add to include a feature (e.g. "Free
                  Wifi", "Air Conditioning")
                </p>
              </div>

              {/* Vehicle Rating */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Vehicle Rating
                </label>
                <div className="p-3 bg-background2 border border-border1 rounded-xl">
                  <StarRatingSelector
                    value={formData.rating}
                    onChange={(val) =>
                      setFormData((prev) => ({ ...prev, rating: val }))
                    }
                  />
                </div>
              </div>

              {/* SEO Keywords */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Keywords (SEO)
                </label>
                <input
                  type="text"
                  name="keywords"
                  value={formData.keywords}
                  onChange={handleChange}
                  placeholder="e.g. airport transfer, luxury car, Cairo airport taxi"
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                />
                <p className="text-[10px] text-foreground2 italic">
                  Separate keywords with commas (max 10)
                </p>
              </div>
            </div>

            {error && (
              <p className="mt-6 text-red-500 text-sm italic font-bold text-center">
                {error}
              </p>
            )}

            <div className="mt-10 flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-4 border border-border1 rounded-2xl text-foreground1 font-bold hover:bg-background2 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-3 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <HiOutlineSave className="text-xl" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AdminEditVehicleModal;
