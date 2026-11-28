import { useState } from "react";
import { VscLock, VscEye, VscEyeClosed } from "react-icons/vsc";

const PasswordInput = ({ 
  name = "password", 
  value, 
  onChange, 
  error, 
  label = "Password",
  className = "" 
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="text-xs font-bold text-foreground2 px-1 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        <VscLock className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-lg z-10" />
        <input
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={name === "password" ? "current-password" : "new-password"}
          className={`w-full bg-background2 border ${
            error ? "border-red-500" : "border-border1"
          } rounded-2xl py-4 pl-12 pr-12 outline-none focus:border-main focus:ring-2 focus:ring-main/20 transition-all text-sm`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground2 hover:text-main transition-colors z-10 cursor-pointer flex items-center justify-center p-1"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <VscEyeClosed className="text-xl" /> : <VscEye className="text-xl" />}
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-1 mb-0 pl-1 font-medium italic">
          {error}
        </p>
      )}
    </div>
  );
};

export default PasswordInput;
