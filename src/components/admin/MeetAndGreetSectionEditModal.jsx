import { useState, useEffect } from "react";
import { HiOutlineX, HiOutlineSave } from "react-icons/hi";
import { updateOffersSectionData } from "../../services/meetAndGreetService";

const MeetAndGreetSectionEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    badgeText: "VIP Airport Service",
    heading: "Meet & Greet",
    description: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        badgeText: initialData.badgeText || "VIP Airport Service",
        heading: initialData.heading || "Meet & Greet",
        description: initialData.description || "",
        isActive: initialData.isActive ?? true,
      });
    } else {
      setFormData({
        badgeText: "VIP Airport Service",
        heading: "Meet & Greet",
        description: "",
        isActive: true,
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateOffersSectionData(formData);
      onUpdate();
      onClose();
    } catch {
      setError("Failed to update meet & greet section settings");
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
              Edit Meet & Greet Settings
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
                    placeholder="VIP Airport Service"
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
                    placeholder="Meet & Greet"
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
                    rows={3}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none resize-none"
                    placeholder="Describe your meet & greet service..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-4">
                    Section Visibility
                  </label>
                  <label className="flex items-center gap-4 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            isActive: e.target.checked,
                          }))
                        }
                      />
                      <div
                        className={`block w-14 h-8 rounded-full transition-colors ${
                          formData.isActive ? "bg-main" : "bg-foreground2/20"
                        }`}
                      ></div>
                      <div
                        className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                          formData.isActive ? "translate-x-6" : ""
                        }`}
                      ></div>
                    </div>
                    <span className="text-foreground1 font-medium select-none">
                      {formData.isActive ? "Visible to everyone" : "Hidden from guests (Admin only)"}
                    </span>
                  </label>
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

export default MeetAndGreetSectionEditModal;
