import React from "react";

const LuggageSelector = ({
  label,
  value = { small: 0, medium: 0, large: 0 },
  onChange,
  max = 50,
  required = false,
}) => {
  const handleChange = (type, val) => {
    onChange({ ...value, [type]: parseInt(val) });
  };

  const luggageTypes = [
    { id: "small", label: "Small" },
    { id: "medium", label: "Medium" },
    { id: "large", label: "Large" },
  ];

  return (
    <div className="flex flex-auto flex-col gap-2 w-full">
      <label className="text-foreground1 font-semibold text-sm px-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-3">
        {luggageTypes.map((type) => (
          <div key={type.id} className="relative group">
            <select
              value={value[type.id] || 0}
              onChange={(e) => handleChange(type.id, e.target.value)}
              className="w-full bg-background2 border border-border1 text-foreground1 rounded-2xl py-4 pl-4 pr-8 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm shadow-sm appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M5%207.5L10%2012.5L15%207.5%22%20stroke%3D%22%2399a1af%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] bg-size-[18px] bg-position-[right_0.6rem_center] bg-no-repeat"
              required={required}
            >
              {Array.from({ length: max + 1 }, (_, i) => i).map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <div className="absolute -top-2 left-3 bg-background1 px-1 text-[10px] text-foreground2 font-bold uppercase tracking-wider">
              {type.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(LuggageSelector);
