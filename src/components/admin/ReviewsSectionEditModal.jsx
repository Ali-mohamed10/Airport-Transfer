import React, { useState, useEffect } from "react";
import { HiOutlineX, HiOutlineSave, HiOutlineUpload } from "react-icons/hi";
import { updateReviewsSectionData } from "../../services/reviewsSectionService";
import { compressAndConvertToBase64 } from "../../utils/compressImage";


const ReviewsSectionEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    badgeText: "Rate Our Service",
    heading: "Share Your Experience",
    description: "Your feedback matters! Rate your journey and share your thoughts to help us provide the best experience for you and our community.",
    image: null,
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        badgeText: initialData.badgeText || "Rate Our Service",
        heading: initialData.heading || "Share Your Experience",
        description: initialData.description || "Your feedback matters! Rate your journey and share your thoughts to help us provide the best experience for you and our community.",
        image: initialData.image || null,
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      setError("");
      
      const base64String = await compressAndConvertToBase64(file);
      setFormData((prev) => ({ ...prev, image: base64String }));
    } catch (err) {
      setError(err.message || "Failed to process image");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateReviewsSectionData(formData);
      onUpdate();
      onClose();
    } catch {
      setError("Failed to update reviews section settings");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div
          className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Reviews Section Settings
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
              {/* Heading Section */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    name="badgeText"
                    value={formData.badgeText}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Rate Our Service"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Main Heading
                  </label>
                  <input
                    type="text"
                    name="heading"
                    value={formData.heading}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Share Your Experience"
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
                    rows="3"
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none resize-none"
                    placeholder="Section description text..."
                  />
                </div>
                
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-foreground2">Section Image</label>
                  <div className="relative group rounded-2xl bg-background2 border-2 border-dashed border-border1 flex items-center justify-center overflow-hidden h-40">
                    {formData.image ? (
                      <img src={formData.image} alt="Reviews Section" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center">
                        <HiOutlineUpload className="text-3xl text-foreground2 mb-2" />
                        <span className="text-xs text-foreground2">Upload Image</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="text-white text-xs font-bold">Replace</span>
                    </div>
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
                className="flex-2 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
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
        </div>
      </div>
  );
};

export default ReviewsSectionEditModal;
