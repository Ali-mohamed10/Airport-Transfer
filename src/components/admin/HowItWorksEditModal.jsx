import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineX,
  HiOutlineCloudUpload,
  HiOutlineSave,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import { updateHowItWorksData } from "../../services/howItWorksService";

const HowItWorksEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    logos: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        logos: initialData.logos || [],
      });
    }
  }, [initialData]);

  const handleLogoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    try {
      const base64s = await Promise.all(
        files.map(async (file) => {
          return await compressAndConvertToBase64(file, { maxSizeMB: 0.05 });
        }),
      );
      setFormData((prev) => ({ ...prev, logos: [...prev.logos, ...base64s] }));
      setError("");
    } catch (err) {
      setError(err.message || "Failed to process logo(s)");
    }
  };

  const replaceLogo = async (index, file) => {
    if (!file) return;
    try {
      const base64 = await compressAndConvertToBase64(file, { maxSizeMB: 0.05 });
      const newLogos = [...formData.logos];
      newLogos[index] = base64;
      setFormData((prev) => ({ ...prev, logos: newLogos }));
      setError("");
    } catch (err) {
      setError(err.message || "Failed to replace logo");
    }
  };

  const removeLogo = (index) => {
    setFormData((prev) => ({
      ...prev,
      logos: prev.logos.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // We merge with initialData to keep title/subtitle if they still exist in DB
      // but since we want to "remove everything", we might just send the logos.
      // However, to be safe with the service, let's just send what we have.
      await updateHowItWorksData({ ...initialData, logos: formData.logos });
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      if (err.message?.includes("exceeds the maximum allowed size")) {
        setError("Total logos size exceeds 1MB limit. Please remove some logos.");
      } else {
        setError("Failed to update Partner Logos");
      }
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
          className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Partner Logos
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
            className="p-6 overflow-y-auto max-h-[85vh]"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border1 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground1">
                    Logos Collection
                  </h3>
                  <p className="text-sm text-foreground2">
                    Manage the logos displayed in the footer section.
                  </p>
                </div>
                <label className="flex items-center gap-2 px-4 py-2 bg-main text-white rounded-xl hover:bg-main/80 transition-all cursor-pointer font-bold shadow-lg shadow-main/20">
                  <HiOutlinePlus /> Add New
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {formData.logos.map((logo, i) => (
                  <div
                    key={i}
                    className="relative group aspect-square bg-background2 rounded-2xl flex items-center justify-center p-4 border border-border1 transition-all hover:border-main/30"
                  >
                    <img
                      src={logo}
                      alt="Logo"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3 rounded-2xl">
                      <label className="p-2 bg-white text-main rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg">
                        <HiOutlineCloudUpload size={18} />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => replaceLogo(i, e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeLogo(i)}
                        className="p-2 bg-red-500 text-white rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg"
                      >
                        <HiOutlineTrash size={18} />
                      </button>
                    </div>
                  </div>
                ))}

                {formData.logos.length === 0 && (
                  <div className="col-span-full py-12 text-center border-2 border-dashed border-border1 rounded-3xl">
                    <p className="text-foreground2 italic">
                      No logos uploaded yet.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <p className="mt-6 text-red-500 text-sm font-bold text-center">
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
                className="flex-2 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <HiOutlineSave className="text-xl" />
                )}
                Save Changes
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default HowItWorksEditModal;
