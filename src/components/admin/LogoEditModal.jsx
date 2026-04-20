import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineX, HiOutlineSave, HiOutlineUpload } from "react-icons/hi";
import { updateLogoData } from "../../services/logoService";

const LogoEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    text: "V E G Y P T",
    image: null,
    imageDark: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        text: initialData.text || "V E G Y P T",
        image: initialData.image || null,
        imageDark: initialData.imageDark || null,
      });
    }
  }, [initialData]);

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 300 * 1024) {
        setError("Image size should be less than 300KB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, [type]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await updateLogoData(formData);
      onUpdate();
      onClose();
    } catch (err) {
      setError("Failed to update logo");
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
          className="bg-background1 border border-border1 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between shrink-0">
            <h2 className="text-xl font-bold text-foreground1">Edit Logo Settings</h2>
            <button onClick={onClose} className="p-2 hover:bg-background2 rounded-full cursor-pointer">
              <HiOutlineX className="text-xl" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-foreground2">Logo Text</label>
              <input
                type="text"
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none font-bold"
                placeholder="e.g. V E G Y P T"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <label className="block text-sm font-bold text-foreground2 text-center">Light Mode Image</label>
                <div className="relative group aspect-square rounded-2xl bg-background2 border-2 border-dashed border-border1 flex items-center justify-center overflow-hidden">
                  {formData.image ? (
                    <img src={formData.image} alt="Logo Light" className="w-full h-full object-contain p-4" />
                  ) : (
                    <HiOutlineUpload className="text-3xl text-foreground2" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "image")}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="text-white text-xs font-bold">Replace</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-bold text-foreground2 text-center">Dark Mode Image</label>
                <div className="relative group aspect-square rounded-2xl bg-slate-800 border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden">
                  {formData.imageDark ? (
                    <img src={formData.imageDark} alt="Logo Dark" className="w-full h-full object-contain p-4" />
                  ) : (
                    <HiOutlineUpload className="text-3xl text-foreground2" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "imageDark")}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="text-white text-xs font-bold">Replace</span>
                  </div>
                </div>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

            <div className="pt-4 flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-border1 rounded-xl text-foreground1 font-bold hover:bg-background2 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-2 px-6 py-3 bg-foreground1 text-background1 rounded-xl font-bold hover:bg-main hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><HiOutlineSave className="text-xl" /> Save Logo</>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LogoEditModal;
