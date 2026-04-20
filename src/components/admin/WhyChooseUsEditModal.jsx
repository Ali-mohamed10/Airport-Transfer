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
import { updateWhyChooseUsData } from "../../services/whyChooseUsService";

const WhyChooseUsEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    image: "",
    features: [],
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        subtitle: initialData.subtitle || "",
        image: initialData.image || "",
        features: initialData.features || [],
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFeatureChange = (index, field, value) => {
    const newFeatures = [...formData.features];
    newFeatures[index] = { ...newFeatures[index], [field]: value };
    setFormData((prev) => ({ ...prev, features: newFeatures }));
  };

  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, { title: "", description: "" }],
    }));
  };

  const removeFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await compressAndConvertToBase64(file);
        setFormData((prev) => ({ ...prev, image: base64 }));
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

    try {
      await updateWhyChooseUsData(formData);
      onUpdate();
      onClose();
    } catch (err) {
      setError("Failed to update section");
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
              Edit Why Choose Us Section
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Side: General Info & Features */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Subtitle (Badge)
                  </label>
                  <input
                    type="text"
                    name="subtitle"
                    value={formData.subtitle}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="e.g. WHY CHOOSE US"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Main Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Main heading..."
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-foreground1">
                      Features
                    </h3>
                    <button
                      type="button"
                      onClick={addFeature}
                      className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all cursor-pointer"
                    >
                      <HiOutlinePlus />
                    </button>
                  </div>

                  {formData.features.map((feature, index) => (
                    <div
                      key={index}
                      className="p-4 bg-background2 rounded-2xl border border-border1 relative group"
                    >
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full cursor-pointer shadow-lg"
                      >
                        <HiOutlineX size={12} />
                      </button>
                      <input
                        type="text"
                        placeholder="Feature Title"
                        value={feature.title}
                        onChange={(e) =>
                          handleFeatureChange(index, "title", e.target.value)
                        }
                        className="w-full bg-transparent font-bold text-foreground1 outline-none mb-2 border-b border-border1 pb-1"
                      />
                      <textarea
                        placeholder="Feature Description"
                        value={feature.description}
                        onChange={(e) =>
                          handleFeatureChange(
                            index,
                            "description",
                            e.target.value,
                          )
                        }
                        className="w-full bg-transparent text-sm text-foreground2 outline-none resize-none"
                        rows="2"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side: Image Upload */}
              <div className="space-y-4">
                <label className="block text-sm font-bold text-foreground2">
                  Section Image
                </label>
                <div className="relative aspect-video bg-background2 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-border1 hover:border-main/50 transition-all group">
                  {formData.image ? (
                    <>
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="w-full h-full object-contain p-4"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <label className="p-3 bg-white text-main rounded-full cursor-pointer hover:scale-110 transition-transform shadow-lg">
                          <HiOutlineCloudUpload className="text-2xl" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <HiOutlineCloudUpload className="text-4xl text-foreground2 opacity-20" />
                      <p className="text-xs text-foreground2 font-bold">
                        Click to upload image
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-foreground2 italic">
                  * Recommended: WebP format, under 500KB
                </p>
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

export default WhyChooseUsEditModal;
