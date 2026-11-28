import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const CountryFlag = ({ countryCode }) => {
  if (!countryCode) return null;

  return (
    <div className="inline-block relative z-1000 w-[20px] h-[14px] overflow-hidden align-middle mb-0.5 border border-border1/30">
      <div className="flag-container pointer-events-none absolute -left-[10px] -top-[14px]">
        <PhoneInput
          key={countryCode.toLowerCase()}
          country={countryCode.toLowerCase()}
          value=""
          onChange={() => {}}
          disabled={true}
          containerClass="!border-none !bg-transparent"
          inputClass="!hidden"
          buttonClass="!border-none !bg-transparent !cursor-default !p-0 !min-w-0"
          showDropdown={false}
        />
      </div>
      <style>{`
        .flag-container .react-tel-input .selected-flag {
          width: 38px !important;
          height: 38px !important;
          padding: 0 !important;
          background: transparent !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          transform: scale(1.1) !important;
        }
        .flag-container .react-tel-input .selected-flag:hover,
        .flag-container .react-tel-input .selected-flag:focus {
          background: transparent !important;
        }
        .flag-container .react-tel-input .selected-flag .arrow {
          display: none !important;
        }
        .flag-container .react-tel-input .selected-flag .flag {
          position: static !important;
          margin: 0 !important;
        }
      `}</style>
    </div>
  );
};

export default React.memo(CountryFlag);
