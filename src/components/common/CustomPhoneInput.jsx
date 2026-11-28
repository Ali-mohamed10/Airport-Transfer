import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const CustomPhoneInput = ({
  label = "Phone Number",
  value,
  onChange,
  countryCode,
  error,
  inputStyles = {},
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-foreground2 px-1 uppercase tracking-wider">
        {label}
      </label>
      <div
        key={countryCode}
        className="phone-input-container relative z-50 animate-in fade-in slide-in-from-bottom-2 duration-300"
      >
        <PhoneInput
          country={countryCode}
          value={value}
          onChange={onChange}
          enableSearch={true}
          disableCountryCode={false}
          countryCodeEditable={false}
          autoFormat={true}
          inputClass={inputStyles.input}
          containerClass="react-tel-input"
          buttonClass={inputStyles.button}
          dropdownClass={inputStyles.dropdown}
          searchClass={inputStyles.search}
          placeholder="123 456 7890"
        />
      </div>
      {error && (
        <p className="text-red-500 text-xs mt-1 font-medium pl-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default React.memo(CustomPhoneInput);
