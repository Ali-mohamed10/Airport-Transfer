import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlinePencilAlt,
  HiOutlineSave,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
  HiOutlineRefresh,
} from "react-icons/hi";
import { getBookingLabels, updateBookingLabels } from "../../services/bookingSettingsService";

const AdminBookingFormSection = () => {
  const [labels, setLabels] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchLabels();
  }, []);

  const fetchLabels = async () => {
    setLoading(true);
    try {
      const result = await getBookingLabels();
      setLabels(result);
    } catch (err) {
      console.error("Fetch Error:", err);
      setMessage({ type: "error", text: "Failed to load labels" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLabel = (key, value) => {
    setLabels((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await updateBookingLabels(labels);
      setMessage({ type: "success", text: "Labels updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Save Error:", err);
      setMessage({ type: "error", text: "Failed to save labels" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-whites dark:bg-card w-1/4 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-20 bg-whites dark:bg-card rounded-2xl border border-border1" />
          ))}
        </div>
      </div>
    );
  }

  const labelInputs = [
    { key: "pickupLocation", icon: <HiOutlinePencilAlt />, label: "Pickup Location Label" },
    { key: "dropoffLocation", icon: <HiOutlinePencilAlt />, label: "Drop-off Location Label" },
    { key: "pickupDate", icon: <HiOutlinePencilAlt />, label: "Pickup Date Label" },
    { key: "pickupTime", icon: <HiOutlinePencilAlt />, label: "Pickup Time Label" },
    { key: "addReturn", icon: <HiOutlinePencilAlt />, label: "Add Return Trip?" },
    { key: "returnDate", icon: <HiOutlinePencilAlt />, label: "Return Date Label" },
    { key: "returnTime", icon: <HiOutlinePencilAlt />, label: "Return Time Label" },
    { key: "flightNumber", icon: <HiOutlinePencilAlt />, label: "Flight Number Label" },
    { key: "people", icon: <HiOutlinePencilAlt />, label: "People Selector Label" },
    { key: "luggage", icon: <HiOutlinePencilAlt />, label: "Luggage Selector Label" },
    { key: "extraWaiting", icon: <HiOutlinePencilAlt />, label: "Waiting Time Label" },
    { key: "submitButton", icon: <HiOutlinePencilAlt />, label: "Search Button Text" },
    { key: "clearButton", icon: <HiOutlinePencilAlt />, label: "Clear Button Text" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-foreground1 flex items-center gap-3">
            <HiOutlinePencilAlt className="text-main" />
            Booking Form Customization
          </h2>
          <p className="text-foreground2 italic">
            Customize the public labels and button texts for the booking form
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={fetchLabels}
            className="p-3 bg-background2 text-foreground1 rounded-xl hover:bg-background2/80 transition-all cursor-pointer"
            title="Reset to latest saved"
          >
            <HiOutlineRefresh />
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-main text-white rounded-xl font-bold hover:bg-main/90 transition-all shadow-lg cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <HiOutlineSave className="text-xl" />
            )}
            Save Changes
          </motion.button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl flex items-center gap-3 ${
              message.type === "success"
                ? "bg-green-500/10 text-green-500 border border-green-500/20"
                : "bg-red-500/10 text-red-500 border border-red-500/20"
            }`}
          >
            {message.type === "success" ? <HiOutlineCheckCircle /> : <HiOutlineExclamation />}
            <span className="font-bold">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {labelInputs.map((input) => (
          <div
            key={input.key}
            className="p-4 bg-whites dark:bg-card border border-border1 rounded-2xl hover:border-main/30 transition-all"
          >
            <label className="block text-xs font-bold text-foreground2 uppercase tracking-widest mb-2 px-1">
              {input.label}
            </label>
            <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground2 group-focus-within:text-main transition-colors">
                {input.icon}
              </div>
              <input
                type="text"
                value={labels[input.key]}
                onChange={(e) => handleUpdateLabel(input.key, e.target.value)}
                className="w-full bg-background2 pl-10 pr-4 py-2.5 rounded-xl border border-transparent focus:border-main focus:bg-background1 transition-all outline-none font-medium text-foreground1"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminBookingFormSection;
