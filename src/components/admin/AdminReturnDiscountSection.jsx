import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import { VscSave, VscCheck } from "react-icons/vsc";

const AdminReturnDiscountSection = () => {
  const [enabled, setEnabled] = useState(false);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "returnDiscount");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setEnabled(data.enabled || false);
          setDiscountPercentage(data.discountPercentage || 0);
          setMessage(data.message || "");
        }
      } catch (error) {
        console.error("Error fetching return discount settings:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(db, "settings", "returnDiscount");
      await setDoc(docRef, {
        enabled,
        discountPercentage: Number(discountPercentage),
        message,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving return discount settings:", error);
      alert("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-4">Loading settings...</div>;

  return (
    <div className="bg-background1 border border-border1 rounded-[2rem] p-6 shadow-lg animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground1">
            Return Trip Discount
          </h2>
          <p className="text-sm text-foreground2">
            Configure dynamic discounts for customers who book return trips.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between p-4 bg-background2 rounded-2xl border border-border1">
          <div>
            <span className="block font-bold text-foreground1">
              Enable Discount
            </span>
            <span className="text-xs text-foreground2">
              Turn on to apply return discounts globally.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEnabled(!enabled)}
            className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
              enabled ? "bg-main" : "bg-gray-500"
            }`}
          >
            <div
              className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                enabled ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Discount Percentage */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-foreground1">
            Discount Percentage (%)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={discountPercentage}
            onChange={(e) => setDiscountPercentage(e.target.value)}
            disabled={!enabled}
            className="w-full p-4 bg-background2 border border-border1 rounded-2xl outline-none focus:border-main focus:ring-1 focus:ring-main disabled:opacity-50 transition-all"
            placeholder="e.g., 10"
          />
        </div>

        {/* Message */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-foreground1">
            Promotional Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={!enabled}
            className="w-full p-4 bg-background2 border border-border1 rounded-2xl outline-none focus:border-main focus:ring-1 focus:ring-main min-h-[100px] resize-none disabled:opacity-50 transition-all"
            placeholder="e.g., Book a return trip and get 10% discount"
          />
          <p className="text-xs text-foreground2">
            This message will be displayed under the Return Trip toggle.
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4 border-t border-border1">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-main text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
          >
            {isSaving ? (
              "Saving..."
            ) : saveSuccess ? (
              <>
                <VscCheck className="text-xl" /> Saved Successfully
              </>
            ) : (
              <>
                <VscSave className="text-xl" /> Save Settings
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminReturnDiscountSection;
