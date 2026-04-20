import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineX,
  HiOutlineSave,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import { updateCheckoutSettings } from "../../services/checkoutService";

const CheckoutEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    cancellationPolicy: [],
    includedInPrice: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        cancellationPolicy: Array.isArray(initialData.cancellationPolicy) 
          ? initialData.cancellationPolicy 
          : initialData.cancellationPolicy ? [initialData.cancellationPolicy] : [],
        includedInPrice: initialData.includedInPrice || [],
      });
    }
  }, [initialData]);

  const handleAddField = (key) => {
    setFormData((prev) => ({
      ...prev,
      [key]: ["", ...(prev[key] || [])],
    }));
  };

  const handleRemoveField = (key, index) => {
    setFormData((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  const handleFieldChange = (key, index, value) => {
    const newList = [...formData[key]];
    newList[index] = value;
    setFormData((prev) => ({ ...prev, [key]: newList }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateCheckoutSettings(formData);
      onUpdate();
      onClose();
    } catch (err) {
      setError("Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Checkout Policies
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
            className="p-6 overflow-y-auto flex-1 space-y-8"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
                  Cancellation Policy
                </label>
                <button
                  type="button"
                  onClick={() => handleAddField("cancellationPolicy")}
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
                      onChange={(e) => handleFieldChange("cancellationPolicy", index, e.target.value)}
                      className="flex-1 px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                      placeholder="e.g. Free cancellation up to 24h before"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveField("cancellationPolicy", index)}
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
                  onClick={() => handleAddField("includedInPrice")}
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
                      onChange={(e) => handleFieldChange("includedInPrice", index, e.target.value)}
                      className="flex-1 px-4 py-2 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                      placeholder="e.g. Meet & Greet service"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveField("includedInPrice", index)}
                      className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                    >
                      <HiOutlineTrash />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm font-bold text-center">
                {error}
              </p>
            )}
          </form>

          <div className="p-6 border-t border-border1 bg-background2/30 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-4 border border-border1 rounded-2xl text-foreground1 font-bold hover:bg-background2 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-2 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <HiOutlineSave className="text-xl" />
              )}
              Save Settings
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CheckoutEditModal;
