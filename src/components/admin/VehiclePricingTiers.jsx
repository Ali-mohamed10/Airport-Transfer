import { useState, useEffect } from "react";
import { HiOutlinePlus, HiOutlineTrash, HiOutlineExclamationCircle } from "react-icons/hi";
import { GOVERNORATES } from "../../utils/governorates";

const VehiclePricingTiers = ({ pricingConfigs, setPricingConfigs }) => {
  const [selectedGov, setSelectedGov] = useState("Cairo");
  const [error, setError] = useState("");

  // Initialize selected governorate if not present in pricingConfigs
  useEffect(() => {
    if (selectedGov && !pricingConfigs[selectedGov.toLowerCase()]) {
      // Don't auto-initialize, let the user see it's empty
    }
  }, [selectedGov, pricingConfigs]);

  const currentConfig = pricingConfigs[selectedGov.toLowerCase()] || {};
  const currentTiers = currentConfig.tiers || [];
  const isAvailable = currentConfig.isAvailable !== false; // default true

  const handleAddTier = () => {
    const lastTier = currentTiers[currentTiers.length - 1];
    const newMin = lastTier ? (lastTier.max || lastTier.min + 1) : 0;
    
    const newTier = {
      min: newMin,
      max: null,
      pricePerKm: 0,
    };

    const updatedTiers = [...currentTiers, newTier];
    updateGovTiers(updatedTiers);
  };

  const handleUpdateTier = (index, field, value) => {
    const updatedTiers = [...currentTiers];
    updatedTiers[index] = { 
        ...updatedTiers[index], 
        [field]: value === "" ? "" : parseFloat(value) 
    };

    validateTiers(updatedTiers);
    updateGovTiers(updatedTiers);
  };

  const handleDeleteTier = (index) => {
    const updatedTiers = currentTiers.filter((_, i) => i !== index);
    validateTiers(updatedTiers);
    updateGovTiers(updatedTiers);
  };

  const updateGovTiers = (tiers) => {
    setPricingConfigs((prev) => {
      const current = prev[selectedGov.toLowerCase()] || {};
      return {
        ...prev,
        [selectedGov.toLowerCase()]: {
          ...current,
          tiers: tiers,
          isAvailable: current.isAvailable !== false,
        },
      };
    });
  };

  const handleToggleAvailability = (checked) => {
    setPricingConfigs((prev) => {
      const current = prev[selectedGov.toLowerCase()] || {};
      return {
        ...prev,
        [selectedGov.toLowerCase()]: {
          ...current,
          tiers: current.tiers || [],
          isAvailable: checked,
        },
      };
    });
  };

  const validateTiers = (tiers) => {
    setError("");
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      if (t.max !== null && t.min >= t.max) {
        setError(`Tier ${i + 1}: Min must be less than Max.`);
        return false;
      }
    }
    return true;
  };

  return (
    <div className="space-y-6 bg-background2/30 p-5 rounded-3xl border border-border1">
      <div className="flex flex-col md:flex-row flex-wrap md:items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="font-bold text-foreground2 tracking-tight mr-2">
            Select Governorate
          </label>
          <select
            value={selectedGov}
            onChange={(e) => setSelectedGov(e.target.value)}
            className="w-full md:w-64 px-4 py-2.5 bg-background1 border border-border1 rounded-xl text-foreground1 outline-none focus:ring-2 focus:ring-main/20"
          >
            {GOVERNORATES.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-foreground2">
            Availability Status
          </label>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => handleToggleAvailability(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-red-500 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500 border border-border1"></div>
            <span className="ml-3 text-xs font-bold text-foreground2 min-w-[90px]">
              {isAvailable ? "Available ✅" : "Not Available ❌"}
            </span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleAddTier}
          className="inline-flex items-center gap-2 px-4 py-2 bg-main text-white text-sm font-bold rounded-lg hover:bg-main/90 transition-all self-end md:self-auto"
        >
          <HiOutlinePlus />
          Add Tier
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs">
          <HiOutlineExclamationCircle className="text-lg shrink-0" />
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border1">
              <th className="pb-3 text-[10px] font-black text-foreground2 uppercase tracking-widest">Min KM</th>
              <th className="pb-3 text-[10px] font-black text-foreground2 uppercase tracking-widest">Max KM</th>
              <th className="pb-3 text-[10px] font-black text-foreground2 uppercase tracking-widest">Price / KM ($)</th>
              <th className="pb-3 text-[10px] font-black text-foreground2 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border1/50">
            {currentTiers.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-8 text-center text-foreground2 text-sm italic">
                  No tiers defined for {selectedGov}. Click "Add Tier" to start.
                </td>
              </tr>
            ) : (
              currentTiers.map((tier, idx) => (
                <tr key={idx} className="group hover:bg-background2/50 transition-colors">
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      value={tier.min}
                      onChange={(e) => handleUpdateTier(idx, "min", e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-lg text-sm text-foreground1 outline-none focus:border-main"
                      placeholder="0"
                    />
                  </td>
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      value={tier.max === null ? "" : tier.max}
                      onChange={(e) => handleUpdateTier(idx, "max", e.target.value === "" ? null : e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-lg text-sm text-foreground1 outline-none focus:border-main"
                      placeholder="∞"
                    />
                  </td>
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      step="0.01"
                      value={tier.pricePerKm}
                      onChange={(e) => handleUpdateTier(idx, "pricePerKm", e.target.value)}
                      className="w-full px-3 py-2 bg-background1 border border-border1 rounded-lg text-sm text-foreground1 outline-none focus:border-main"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteTier(idx)}
                      className="p-2 text-foreground2 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    >
                      <HiOutlineTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* {currentTiers.length > 0 && (
        <div className="p-4 bg-main/5 border border-main/10 rounded-2xl">
          <h4 className="text-xs font-bold text-main uppercase mb-2">Pricing Preview for {selectedGov}</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[15, 45, 150, 450].map(dist => {
               const tier = currentTiers.find(t => dist >= t.min && (t.max === null || dist < t.max));
               const price = tier ? (dist * tier.pricePerKm).toFixed(2) : "0.00";
               return (
                 <div key={dist} className="text-center p-2 rounded-xl bg-background1 border border-border1/50">
                    <p className="text-[10px] text-foreground2 font-bold">{dist} KM</p>
                    <p className="text-sm font-black text-foreground1">${price}</p>
                    <p className="text-[9px] text-foreground2 italic">{tier ? `@ $${tier.pricePerKm}/km` : 'No tier'}</p>
                 </div>
               )
            })}
          </div>
        </div>
      )} */}
    </div>
  );
};

export default VehiclePricingTiers;
