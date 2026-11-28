import React, { useState, useEffect } from "react";
import { HiOutlineX, HiOutlineSave, HiPlus, HiTrash } from "react-icons/hi";
import { updateFAQData } from "../../services/faqService";

const FAQEditModal = ({ isOpen, onClose, initialData, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "FAQ",
    heading: "Frequently Asked Questions",
    description: "Find answers to the most common questions about our airport transfer and private car services in Egypt.",
    isActive: true,
    faqs: [
      {
        question: "How much does an airport transfer from Cairo Airport cost?",
        answer: "The cost depends on the vehicle type and your exact destination in Cairo or Giza. You can see the exact price by entering your details in our booking form above.",
      },
      {
        question: "Do you offer services from Hurghada or Sharm El-Sheikh airports?",
        answer: "Yes, we cover all 27 governorates in Egypt, including major tourist destinations like Hurghada, Sharm El-Sheikh, Luxor, and Aswan.",
      },
    ],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title ?? "FAQ",
        heading: initialData.heading ?? "Frequently Asked Questions",
        description: initialData.description ?? "Find answers to the most common questions about our airport transfer and private car services in Egypt.",
        isActive: initialData.isActive ?? true,
        faqs: initialData.faqs || formData.faqs,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFAQChange = (index, field, value) => {
    const updatedFAQs = [...formData.faqs];
    updatedFAQs[index][field] = value;
    setFormData((prev) => ({ ...prev, faqs: updatedFAQs }));
  };

  const addFAQ = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: "", answer: "" }],
    }));
  };

  const removeFAQ = (index) => {
    const updatedFAQs = formData.faqs.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, faqs: updatedFAQs }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateFAQData(formData);
      onUpdate();
      onClose();
    } catch {
      setError("Failed to update FAQ section settings");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-background1 border border-border1 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-border1 flex items-center justify-between bg-background2/30 shrink-0">
          <h2 className="text-xl font-bold text-foreground1">
            Edit FAQ Section
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background2 rounded-full text-foreground2 transition-colors cursor-pointer"
          >
            <HiOutlineX className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-foreground2 mb-2">
                Badge Text
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors"
                placeholder="FAQ"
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
                className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors"
                placeholder="Frequently Asked Questions"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-foreground2 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="2"
                className="w-full px-4 py-3 bg-background2 border border-border1 rounded-xl text-foreground1 outline-none focus:border-main transition-colors resize-none"
                placeholder="Find answers to the most common questions..."
              />
            </div>
          </div>

          <div className="border-t border-border1 pt-6 mt-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-foreground1">Q&A Items</h3>
              <button
                type="button"
                onClick={addFAQ}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-main/10 text-main font-bold rounded-lg hover:bg-main hover:text-white transition-colors cursor-pointer"
              >
                <HiPlus /> Add Question
              </button>
            </div>

            <div className="space-y-4">
              {formData.faqs.map((faq, index) => (
                <div key={index} className="p-4 bg-background2 rounded-2xl border border-border1 flex gap-4">
                  <div className="flex-1 space-y-3">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFAQChange(index, "question", e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-lg text-foreground1 outline-none focus:border-main text-sm font-bold"
                      placeholder="Question?"
                      required
                    />
                    <textarea
                      value={faq.answer}
                      onChange={(e) => handleFAQChange(index, "answer", e.target.value)}
                      rows="2"
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-lg text-foreground1 outline-none focus:border-main text-sm resize-none"
                      placeholder="Answer..."
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFAQ(index)}
                    className="shrink-0 p-2 text-red-500 hover:bg-red-500/10 rounded-lg h-fit transition-colors cursor-pointer"
                  >
                    <HiTrash className="text-lg" />
                  </button>
                </div>
              ))}
              {formData.faqs.length === 0 && (
                <p className="text-center text-foreground2 py-4 text-sm font-medium">No FAQs added yet.</p>
              )}
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm font-bold text-center mt-2">
              {error}
            </p>
          )}

          <div className="mt-4 flex gap-4 shrink-0 pt-4 border-t border-border1">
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
              className="flex-2 px-6 py-4 bg-foreground1 text-background1 rounded-2xl font-bold hover:bg-main hover:text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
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

export default FAQEditModal;
