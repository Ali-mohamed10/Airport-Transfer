import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineX,
  HiOutlineCloudUpload,
  HiOutlineSave,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi";
import { compressAndConvertToBase64 } from "../../utils/compressImage";
import { updateHeroData } from "../../services/heroService";

const HeroEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    images: ["", "", ""],
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        subtitle: initialData.subtitle || "",
        description: initialData.description || "",
        buttonText: initialData.buttonText || "",
        images:
          initialData.images && initialData.images.length > 0
            ? initialData.images
            : ["", "", ""],
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e, index) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await compressAndConvertToBase64(file, { maxSizeMB: 0.08 });
        const newImages = [...formData.images];
        newImages[index] = base64;
        setFormData((prev) => ({ ...prev, images: newImages }));
        setError("");
      } catch (err) {
        setError(err.message || "Failed to process image");
      }
    }
  };

  const handleNewImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await compressAndConvertToBase64(file, { maxSizeMB: 0.08 });
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, base64],
        }));
        setError("");
        // Reset the input value so the same file can be selected again if needed
        e.target.value = "";
      } catch (err) {
        setError(err.message || "Failed to process image");
      }
    }
  };

  const removeImageSlot = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Filter out empty images before saving
    const finalImages = formData.images.filter((img) => img !== "");

    if (finalImages.length === 0) {
      setError("Please add at least one image.");
      setLoading(false);
      return;
    }

    try {
      await updateHeroData({ ...formData, images: finalImages });
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      if (err.message?.includes("exceeds the maximum allowed size")) {
        setError("Total data size exceeds 1MB limit. Please remove some images or RE-UPLOAD CURRENT IMAGES to compress them further.");
      } else {
        setError("Failed to update hero section. Please try again.");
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
          className="bg-background1 border border-border1 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Hero Section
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Text Inputs */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Hero Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Main heading text..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Hero Subtitle / Highlight
                  </label>
                  <input
                    type="text"
                    name="subtitle"
                    value={formData.subtitle}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Highlighted word (e.g. Easily)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors resize-y min-h-[100px]"
                    placeholder="Hero description text..."
                  />
                </div>
              </div>

              {/* Image Uploads Header */}
              <div className="md:col-span-2 flex items-center justify-between mt-4">
                <h3 className="text-lg font-bold text-foreground1">
                  Slideshow Images
                </h3>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleNewImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-main/10 text-main font-bold rounded-xl hover:bg-main/20 transition-all cursor-pointer"
                  >
                    <HiOutlinePlus />
                    Add Image
                  </button>
                </div>
              </div>

              {/* Image Grid */}
              <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative group space-y-2">
                    <div className="relative aspect-square bg-background2 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-border1 group-hover:border-main/50 transition-all">
                      {img ? (
                        <>
                          <img
                            src={img}
                            alt="Preview"
                            className="w-full h-full object-contain p-2"
                          />
                          <div className="absolute inset-0 bg-black/40 transition-opacity flex items-center justify-center gap-2">
                            <label className="p-2 bg-white text-main rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg">
                              <HiOutlineCloudUpload className="text-xl" />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageChange(e, index)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => removeImageSlot(index)}
                              className="p-2 bg-white text-red-500 rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg"
                            >
                              <HiOutlineTrash className="text-xl" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <HiOutlineCloudUpload className="text-3xl text-foreground2 opacity-20" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(e, index)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-center font-bold text-foreground2">
                      Slot {index + 1} (Will be compressed to &lt;100KB)
                    </p>

                    {formData.images.length > 1 && !img && (
                      <button
                        type="button"
                        onClick={() => removeImageSlot(index)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <HiOutlineX size={12} />
                      </button>
                    )}
                  </div>
                ))}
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
                className="flex-3 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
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

export default HeroEditModal;
