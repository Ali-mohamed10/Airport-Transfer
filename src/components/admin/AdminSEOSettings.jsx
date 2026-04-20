import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiOutlineSave, HiOutlineSearch } from "react-icons/hi";
import { getSEOSettings, updateSEOSettings } from "../../services/settingsService";

const AdminSEOSettings = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    keywords: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getSEOSettings();
        if (data) {
          setFormData({
            title: data.title || "",
            description: data.description || "",
            keywords: data.keywords || "",
          });
        }
      } catch (err) {
        console.error("Failed to load SEO settings:", err);
        setError("Failed to load initial settings.");
      } finally {
        setFetching(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      setError("Title and Description are required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      await updateSEOSettings(formData);
      setSuccess(true);
      // Optional: Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to save settings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-main border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-foreground1 flex items-center gap-2">
            <HiOutlineSearch className="text-main" />
            Global SEO Settings
          </h2>
          <p className="text-foreground2 italic">
            Manage website metadata for search engines and social sharing
          </p>
        </div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="bg-background1 border border-border1 rounded-3xl p-6 md:p-8 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 gap-6">
          {/* Page Title */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground2">
              Website Title Tag
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Airport Transfer - Professional Booking"
              className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none transition-all"
              required
            />
          </div>

          {/* Meta Description */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground2">
              Meta Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Provide a concise summary of your website for search results..."
              className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none transition-all resize-none"
              required
            />
            <p className="text-[10px] text-foreground2 italic text-right">
              {formData.description.length} / 160 recommended characters
            </p>
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground2">
              Keywords (Comma separated)
            </label>
            <input
              type="text"
              name="keywords"
              value={formData.keywords}
              onChange={handleChange}
              placeholder="airport, taxi, transfer, egypt, kairo..."
              className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 focus:ring-2 focus:ring-main/20 focus:border-main outline-none transition-all"
            />
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-sm font-bold animate-pulse">{error}</p>
        )}

        {success && (
          <p className="text-green-500 text-sm font-bold">
            ✓ SEO settings updated successfully
          </p>
        )}

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-8 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl shadow-foreground1/5 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <HiOutlineSave className="text-xl" />
                Save SEO Settings
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default AdminSEOSettings;
