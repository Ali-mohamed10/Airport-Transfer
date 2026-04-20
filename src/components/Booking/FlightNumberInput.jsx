import React from "react";
import { MdFlight } from "react-icons/md";

const FlightNumberInput = ({
  label = "Flight Number",
  value,
  onChange,
  isUnknown,
  onToggleUnknown,
  required = false,
}) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between px-1">
        <label className="text-foreground1 font-semibold text-sm whitespace-nowrap">
          {label}{" "}
          {required && !isUnknown && <span className="text-red-500">*</span>}
        </label>
        <label className="flex items-center gap-1 cursor-pointer select-none group/check">
          <input
            type="checkbox"
            checked={isUnknown}
            onChange={(e) => onToggleUnknown(e.target.checked)}
            className="w-4 h-4 accent-main rounded border-border1 focus:ring-main/20 cursor-pointer"
          />
          <span className="text-xs whitespace-nowrap text-foreground1/60 font-normal group-hover/check:text-main transition-colors">
            I don't know it
          </span>
        </label>
      </div>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl">
          <MdFlight
            className={`transition-all duration-300 ${isUnknown ? "opacity-30 scale-90" : "rotate-45"}`}
          />
        </div>
        <input
          type="text"
          value={isUnknown ? "" : value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          disabled={isUnknown}
          placeholder={isUnknown ? "Not provided" : "e.g. EK123"}
          className={`w-full bg-background2 border border-border1 text-foreground1 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all text-sm shadow-sm
            ${
              isUnknown
                ? "opacity-50 cursor-not-allowed bg-background1/50"
                : "focus:border-main focus:ring-2 focus:ring-main/20"
            }
          `}
          required={required && !isUnknown}
        />
      </div>
    </div>
  );
};

export default React.memo(FlightNumberInput);
