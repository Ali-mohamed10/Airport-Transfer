import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  HiOutlineX,
  HiOutlineCloudUpload,
  HiOutlineSave,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import { db } from "../../config/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import StarRatingSelector from "../StarRatingSelector";
import VehiclePricingTiers from "./VehiclePricingTiers";

const AdminEditVehicleModal = ({ isOpen, onClose, vehicle }) => {
  const [unavailableSlots, setUnavailableSlots] = useState([]);
  const [newSlotFromDate, setNewSlotFromDate] = useState("");
  const [newSlotToDate, setNewSlotToDate] = useState("");
  const [newSlotFrom, setNewSlotFrom] = useState("");
  const [newSlotTo, setNewSlotTo] = useState("");
  const [deletedSlotIds, setDeletedSlotIds] = useState([]);


  const [formData, setFormData] = useState({
    name: "",
    description: "",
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
    totalUnits: 1,
    availabilityBufferHours: 4,
    cancellationPolicy: [],
    includedInPrice: [],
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

    const fetchSlots = async () => {
      if (vehicle?.id) {
        try {
          const { getDocs, collection, query, orderBy } = await import("firebase/firestore");
          const slotsSnap = await getDocs(
            query(collection(db, `vehicleTypes/${vehicle.id}/unavailableSlots`), orderBy("date", "asc"))
          );
          
          const now = new Date();
          const activeSlots = [];
          const expiredIds = [];
          
          slotsSnap.docs.forEach(doc => {
            const data = doc.data();
            // Use date and toTime to determine if the slot has ended
            const endDateTime = new Date(`${data.date}T${data.toTime}:00`);
            if (endDateTime < now) {
              expiredIds.push(doc.id);
            } else {
              activeSlots.push({ id: doc.id, ...data });
            }
          });
          
          setUnavailableSlots(activeSlots);
          setDeletedSlotIds(expiredIds);
        } catch (err) {
          console.error("Error fetching unavailable slots:", err);
        }
      }
    };


    if (vehicle) {
      console.log("Loading vehicle for edit:", vehicle);
      setUnavailableSlots([]);
      setDeletedSlotIds([]);
      setNewSlotFromDate("");
      setNewSlotToDate("");
      setNewSlotFrom("");
      setNewSlotTo("");

      
      setFormData({
        name: vehicle.name || "",
        description: vehicle.description || "",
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
        availabilityBufferHours: vehicle.availabilityBufferHours ?? 4,
        totalUnits: vehicle.totalUnits ?? 1,
        cancellationPolicy: vehicle.cancellationPolicy || [],
        includedInPrice: vehicle.includedInPrice || [],
      });
      fetchPricing();
      fetchSlots();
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

  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, mins] = timeStr.split(':').map(Number);
    return hours * 60 + mins;
  };


  const handleAddSlot = () => {
    if (!newSlotFromDate || !newSlotFrom || !newSlotTo) {
      setError("Please fill from-date, from-time, and to-time.");
      return;
    }
    
    // Default toDate to fromDate if not provided
    const toDate = newSlotToDate || newSlotFromDate;
    
    if (newSlotFromDate > toDate) {
      setError("From Date must be before or equal to To Date.");
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    if (newSlotFromDate < today) {
      setError("Cannot block past dates.");
      return;
    }

    // Generate individual slots for each date in the range
    const start = new Date(newSlotFromDate);
    const end = new Date(toDate);
    const newSlots = [];
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const isStartDay = dateStr === newSlotFromDate;
      const isEndDay = dateStr === toDate;
      
      const slotFromTime = isStartDay ? newSlotFrom : "00:00";
      const slotToTime = isEndDay ? newSlotTo : "23:59";

      // Validation for same-day times
      if (isStartDay && isEndDay) {
        const fromMins = timeToMinutes(newSlotFrom);
        const toMins = timeToMinutes(newSlotTo);
        if (fromMins >= toMins) {
          setError("On the same day, From Time must be before To Time.");
          return;
        }
      }

      // Check overlap in current list
      const isOverlap = unavailableSlots.some(slot => {
        if (slot.date !== dateStr) return false;
        const sFrom = timeToMinutes(slot.fromTime);
        const sTo = timeToMinutes(slot.toTime);
        const nFrom = timeToMinutes(slotFromTime);
        const nTo = timeToMinutes(slotToTime);
        return (nFrom <= sTo && nTo >= sFrom);
      });

      if (isOverlap) {
        setError(`Overlap detected on ${dateStr}. Please check existing slots.`);
        return;
      }

      newSlots.push({ date: dateStr, fromTime: slotFromTime, toTime: slotToTime });
    }

    setUnavailableSlots([...unavailableSlots, ...newSlots]);
    setNewSlotFromDate("");
    setNewSlotToDate("");
    setNewSlotFrom("");
    setNewSlotTo("");
    setError("");
  };


  const handleRemoveSlot = (index) => {
    const slotToRemove = unavailableSlots[index];
    if (slotToRemove.id) {
      setDeletedSlotIds([...deletedSlotIds, slotToRemove.id]);
    }
    setUnavailableSlots(unavailableSlots.filter((_, i) => i !== index));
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
        description: formData.description || "",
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
        availabilityBufferHours: formData.availabilityBufferHours !== "" ? Number(formData.availabilityBufferHours) : 0,
        totalUnits: formData.totalUnits !== "" ? Number(formData.totalUnits) : 1,
        cancellationPolicy: formData.cancellationPolicy || [],
        includedInPrice: formData.includedInPrice || [],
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

      // Save unavailable slots
      const { addDoc, deleteDoc, collection: fireColl } = await import("firebase/firestore");
      
      // Delete removed slots
      for (const id of deletedSlotIds) {
        await deleteDoc(fireDoc(db, `vehicleTypes/${vehicle.id}/unavailableSlots`, id));
      }

      // Add new slots (those without an id)
      for (const slot of unavailableSlots) {
        if (!slot.id) {
          await addDoc(fireColl(db, `vehicleTypes/${vehicle.id}/unavailableSlots`), {
            date: slot.date,
            fromTime: slot.fromTime,
            toTime: slot.toTime,
            createdAt: serverTimestamp()
          });
        }
      }

      console.log("Update successful!");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  return createPortal(

        <div className="fixed inset-0 z-999 flex items-start justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
          <div
            className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-bottom-10 duration-500 my-8 md:my-16"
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
            className="p-6"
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

              {/* Description */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-foreground2">
                  Vehicle Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none resize-none"
                  placeholder="e.g. A luxury vehicle perfect for your comfort..."
                ></textarea>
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

              {/* Price Tiers */}
              <div className="space-y-4 md:col-span-2 border-t border-border1 pt-4 mt-2">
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

              {/* Total Units */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Total Vehicles Available
                </label>
                <input
                  type="number"
                  name="totalUnits"
                  min="1"
                  value={formData.totalUnits}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                  placeholder="e.g. 4"
                  required
                />
              </div>

              {/* Buffer Time */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground2">
                  Unavailable Buffer (Hours)
                </label>
                <input
                  type="number"
                  name="availabilityBufferHours"
                  min="0"
                  step="0.5"
                  value={formData.availabilityBufferHours}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none"
                  placeholder="e.g. 4"
                  required
                />
                <p className="text-[10px] text-foreground2 opacity-80">
                  Hours before/after pickup vehicle is blocked
                </p>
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

              {/* Cancellation Policy & Included in Price (From CheckoutEditModal pattern) */}
              <div className="md:col-span-2 space-y-6 border-t border-border1 pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                      Cancellation Policy
                    </label>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, cancellationPolicy: ["", ...prev.cancellationPolicy] }))}
                      className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all cursor-pointer"
                    >
                      <HiOutlinePlus />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.cancellationPolicy.map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newList = [...formData.cancellationPolicy];
                            newList[index] = e.target.value;
                            setFormData(prev => ({ ...prev, cancellationPolicy: newList }));
                          }}
                          className="flex-1 px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none text-sm"
                          placeholder="e.g. Free cancellation up to 24h before"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, cancellationPolicy: prev.cancellationPolicy.filter((_, i) => i !== index) }))}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                        >
                          <HiOutlineTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                      Included in the Price
                    </label>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, includedInPrice: ["", ...prev.includedInPrice] }))}
                      className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all cursor-pointer"
                    >
                      <HiOutlinePlus />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.includedInPrice.map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newList = [...formData.includedInPrice];
                            newList[index] = e.target.value;
                            setFormData(prev => ({ ...prev, includedInPrice: newList }));
                          }}
                          className="flex-1 px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none text-sm"
                          placeholder="e.g. Meet & Greet service"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, includedInPrice: prev.includedInPrice.filter((_, i) => i !== index) }))}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                        >
                          <HiOutlineTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vehicle Unavailability */}
              <div className="md:col-span-2 space-y-4 bg-background2/30 p-4 rounded-2xl border border-border1">
                <h3 className="text-md font-bold text-foreground1 border-b border-border1 pb-2">
                  Vehicle Unavailability
                </h3>
                
                <div className="flex flex-col md:flex-row flex-wrap gap-2 items-end">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-foreground2">From Date</label>
                    <input 
                      type="date"
                      value={newSlotFromDate}
                      onChange={(e) => setNewSlotFromDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-xl text-foreground1 text-sm outline-none"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-foreground2">To Date (Optional)</label>
                    <input 
                      type="date"
                      value={newSlotToDate}
                      onChange={(e) => setNewSlotToDate(e.target.value)}
                      min={newSlotFromDate || new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-xl text-foreground1 text-sm outline-none"
                    />
                  </div>

                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-foreground2">From (HH:mm)</label>
                    <input 
                      type="time"
                      value={newSlotFrom}
                      onChange={(e) => setNewSlotFrom(e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-xl text-foreground1 text-sm outline-none"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-foreground2">To (HH:mm)</label>
                    <input 
                      type="time"
                      value={newSlotTo}
                      onChange={(e) => setNewSlotTo(e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-xl text-foreground1 text-sm outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="px-6 py-2 bg-foreground1 text-background1 font-bold rounded-xl hover:bg-main hover:text-white transition-all text-sm h-[38px] cursor-pointer"
                  >
                    Add Slot
                  </button>
                </div>

                {unavailableSlots.length > 0 && (
                  <div className="flex flex-col gap-2 mt-4">
                    {unavailableSlots.map((slot, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-background1 border border-border1 p-2 rounded-xl text-sm">
                        <span className="font-bold">{slot.date}</span>
                        <span className="text-foreground2">{slot.fromTime} - {slot.toTime}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(idx)}
                          className="text-red-500 hover:text-red-600 font-bold px-2 py-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
          </div>
        </div>

    , document.body
  );
};

export default AdminEditVehicleModal;
