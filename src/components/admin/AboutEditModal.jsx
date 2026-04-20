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
import { updateAboutData } from "../../services/aboutService";

const AboutEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "",
    badge: "",
    description: "",
    image: "",
    highlights: [],
    stats: [],
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        badge: initialData.badge || "",
        description: initialData.description || "",
        image: initialData.image || "",
        highlights: initialData.highlights || [],
        stats: initialData.stats || [],
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (index, field, value, arrayName) => {
    const newArray = [...formData[arrayName]];
    newArray[index] = { ...newArray[index], [field]: value };
    setFormData((prev) => ({ ...prev, [arrayName]: newArray }));
  };

  const addItem = (arrayName, defaultItem) => {
    setFormData((prev) => ({
      ...prev,
      [arrayName]: [...prev[arrayName], defaultItem],
    }));
  };

  const removeItem = (index, arrayName) => {
    setFormData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index),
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
      await updateAboutData(formData);
      onUpdate();
      onClose();
    } catch (err) {
      setError("Failed to update about section");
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
              Edit About Section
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
              {/* Basic Info */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-foreground2">
                    About Image
                  </label>
                  <div className="relative group aspect-video bg-background2 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-border1 hover:border-main/50 transition-all">
                    {formData.image ? (
                      <>
                        <img
                          src={formData.image}
                          alt="Preview"
                          className="w-full h-full object-cover"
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
                        <p className="text-xs text-foreground2">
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
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Badge (Small Upper Text)
                  </label>
                  <input
                    type="text"
                    name="badge"
                    value={formData.badge}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors"
                    placeholder="e.g. Professional Airport Transfers"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors"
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
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none resize-none focus:border-main transition-colors"
                  />
                </div>
              </div>

              {/* Highlights & Stats */}
              <div className="space-y-8">
                {/* Highlights */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-foreground1">
                      Highlights
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        addItem("highlights", { title: "", desc: "" })
                      }
                      className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all"
                    >
                      <HiOutlinePlus />
                    </button>
                  </div>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {formData.highlights.map((h, i) => (
                      <div
                        key={i}
                        className="p-4 bg-background2 rounded-2xl border border-border1 relative"
                      >
                        <button
                          type="button"
                          onClick={() => removeItem(i, "highlights")}
                          className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full cursor-pointer"
                        >
                          <HiOutlineX size={12} />
                        </button>
                        <input
                          type="text"
                          placeholder="Highlight Title"
                          value={h.title}
                          onChange={(e) =>
                            handleArrayChange(
                              i,
                              "title",
                              e.target.value,
                              "highlights",
                            )
                          }
                          className="w-full bg-transparent font-bold text-foreground1 outline-none mb-1"
                        />
                        <textarea
                          placeholder="Description"
                          value={h.desc}
                          onChange={(e) =>
                            handleArrayChange(
                              i,
                              "desc",
                              e.target.value,
                              "highlights",
                            )
                          }
                          className="w-full bg-transparent text-sm text-foreground2 outline-none resize-none"
                          rows="2"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-foreground1">
                      Statistics
                    </h3>
                    <button
                      type="button"
                      onClick={() => addItem("stats", { label: "", value: "" })}
                      className="p-2 bg-main/10 text-main rounded-lg hover:bg-main/20 transition-all"
                    >
                      <HiOutlinePlus />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {formData.stats.map((s, i) => (
                      <div
                        key={i}
                        className="p-3 bg-background2 rounded-xl border border-border1 relative"
                      >
                        <button
                          type="button"
                          onClick={() => removeItem(i, "stats")}
                          className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full cursor-pointer"
                        >
                          <HiOutlineX size={10} />
                        </button>
                        <input
                          type="text"
                          placeholder="Value (e.g. 10K+)"
                          value={s.value}
                          onChange={(e) =>
                            handleArrayChange(
                              i,
                              "value",
                              e.target.value,
                              "stats",
                            )
                          }
                          className="w-full bg-transparent font-black text-main outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Label"
                          value={s.label}
                          onChange={(e) =>
                            handleArrayChange(
                              i,
                              "label",
                              e.target.value,
                              "stats",
                            )
                          }
                          className="w-full bg-transparent text-xs text-foreground2 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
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
                className="flex-3 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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

export default AboutEditModal;
