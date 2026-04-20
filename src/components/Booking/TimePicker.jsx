import React from "react";
import { VscWatch } from "react-icons/vsc";

const TimePicker = ({ label, value, onChange, required = false }) => {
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

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-foreground1 font-semibold text-sm px-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative group cursor-pointer" onClick={handleClick}>
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl">
          <VscWatch />
        </div>
        <input
          ref={inputRef}
          type="time"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            e.target.blur();
          }}
          className="w-full bg-background2 border border-border1 text-foreground1 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm shadow-sm appearance-none cursor-pointer"
          required={required}
        />
      </div>
    </div>
  );
};

export default React.memo(TimePicker);
