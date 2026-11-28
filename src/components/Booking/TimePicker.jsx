import React from "react";
import { VscWatch, VscWarning } from "react-icons/vsc";

const isTimeInRange = (time, start, end) => {
  if (!time || !start || !end) return true;
  const [timeH, timeM] = time.split(":").map(Number);
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  const timeMins = timeH * 60 + timeM;
  const startMins = startH * 60 + startM;
  const endMins = endH * 60 + endM;
  if (endMins < startMins) {
    return timeMins >= startMins || timeMins <= endMins;
  }
  return timeMins >= startMins && timeMins <= endMins;
};

const formatTime12h = (timeStr) => {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${m} ${ampm}`;
};

const TimePicker = ({ label, value, onChange, required = false, minTime, maxTime }) => {
  const inputRef = React.useRef(null);

  const handleClick = () => {
    if (inputRef.current) {
      if (inputRef.current.showPicker) {
        inputRef.current.showPicker();
      } else {
        inputRef.current.focus();
      }
    }
  };

  // HTML5 time input does not support min > max (overnight ranges).
  // If the range crosses midnight (e.g., 22:00 to 04:00), minTime will be lexicographically > maxTime.
  // In that case, we don't apply native min/max attributes to avoid breaking the native picker.
  const applyNativeLimits = minTime && maxTime && minTime <= maxTime;
  
  const hasRange = minTime && maxTime;
  const isValid = !hasRange || isTimeInRange(value, minTime, maxTime);

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-foreground1 font-semibold text-sm px-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative group cursor-pointer" onClick={handleClick}>
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl pointer-events-none z-10">
          <VscWatch />
        </div>
        <input
          ref={inputRef}
          type="time"
          value={value}
          min={applyNativeLimits ? minTime : undefined}
          max={applyNativeLimits ? maxTime : undefined}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          className={`w-full bg-background2 border text-foreground1 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm shadow-sm appearance-none cursor-pointer ${
            !isValid ? 'border-red-500 ring-1 ring-red-500/50' : 'border-border1'
          }`}
          required={required}
        />
      </div>
      {!isValid && (
        <div className="flex items-center gap-1.5 text-xs text-red-500 px-1 mt-1 animate-in fade-in slide-in-from-top-1">
          <VscWarning className="text-lg shrink-0" />
          <span>
            Please select a pickup time between {formatTime12h(minTime)} and {formatTime12h(maxTime)}.
          </span>
        </div>
      )}
    </div>
  );
};

export default React.memo(TimePicker);
