import React from "react";
import { HiOutlineBadgeCheck } from "react-icons/hi";

const ReturnToggle = ({ label, isEnabled, onToggle, discountMsg }) => {
  return (
    <div className="flex flex-col gap-2 w-full group">
      <div
        className={`p-4 rounded-2xl transition-all duration-300 border ${
          isEnabled
            ? "bg-main/5 border-main shadow-sm shadow-main/10"
            : "bg-background2/50 border-border1 hover:border-main/30"
        }`}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="text-foreground1 font-bold text-sm tracking-tight whitespace-nowrap truncate">
              {label}
            </span>
            <button
              type="button"
              onClick={() => onToggle(!isEnabled)}
              className={`shrink-0 relative w-12 h-6 rounded-full transition-all duration-500 ease-in-out outline-none focus:ring-4 focus:ring-main/10 ${
                isEnabled
                  ? "bg-main shadow-lg shadow-main/30"
                  : "bg-gray-300 dark:bg-gray-700"
              }`}
              aria-label={label}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-500 ease-in-out ${
                  isEnabled
                    ? "translate-x-6 scale-110"
                    : "translate-x-0 scale-100"
                }`}
              />
            </button>
          </div>
          {discountMsg && (
            <div className="flex items-center gap-1.5 animate-in fade-in slide-in-from-left-2 duration-500">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-500/10 text-green-600 text-[10px] font-black uppercase tracking-wider rounded-full border border-green-500/20">
                <HiOutlineBadgeCheck className="text-xs" />
                {discountMsg}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(ReturnToggle);
