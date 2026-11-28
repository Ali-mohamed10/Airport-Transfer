import { useState, useEffect } from "react";
import { HiOutlineX, HiOutlineSave } from "react-icons/hi";
import { updateContactData } from "../../services/contactService";

const ContactEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "Contact Us",
    heading: "Have any questions? We're here to help you 24/7",
    description: "Our team is ready to answer all your inquiries and bookings around the clock. Choose the way you prefer to reach us.",
    phone: "+20 01007747722",
    whatsapp: "+20 01007747722",
    email: "reservations@egyptairporttransfers.com",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "Contact Us",
        heading: initialData.heading || "Have any questions? We're here to help you 24/7",
        description: initialData.description || "Our team is ready to answer all your inquiries and bookings around the clock. Choose the way you prefer to reach us.",
        phone: initialData.phone || "+20 01007747722",
        whatsapp: initialData.whatsapp || "+20 01007747722",
        email: initialData.email || "reservations@egyptairporttransfers.com",
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateContactData(formData);
      onUpdate();
      onClose();
    } catch {
      setError("Failed to update contact section");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
      <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
        <div
          className="bg-background1 border border-border1 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
        >
          <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30">
            <h2 className="text-xl font-bold text-foreground1">
              Edit Contact Section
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
                    Badge Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="Contact Us"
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
                    placeholder="Main heading text..."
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
                    rows="2"
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none resize-none"
                    placeholder="Section description text..."
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="+44 7441441958"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="+44 7441441958"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-foreground2 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none"
                    placeholder="reservations@egyptairporttransfers.com"
                  />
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

export default ContactEditModal;
