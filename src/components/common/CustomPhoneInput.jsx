import React from "react";
import { motion } from "framer-motion";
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
      <motion.div
        key={countryCode}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="phone-input-container relative"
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
      </motion.div>
      {error && (
        <p className="text-red-500 text-xs mt-1 font-medium pl-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default React.memo(CustomPhoneInput);
