import React from "react";
import { motion } from "framer-motion";

const ReturnToggle = ({ label, isEnabled, onToggle }) => {
  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-[#ececec] border border-border1 rounded-2xl shadow-sm">
      <span className="text-black font-semibold text-sm">{label}</span>
      <button
        type="button"
        onClick={() => onToggle(!isEnabled)}
        className={`relative w-12 h-6 rounded-full transition-colors duration-200 outline-none focus:ring-2 focus:ring-main/20 ${
          isEnabled ? "bg-main" : "bg-gray-500"
        }`}
      >
        <motion.div
          animate={{ x: isEnabled ? 24 : 2 }}
          initial={false}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-md"
        />
      </button>
    </div>
  );
};

export default React.memo(ReturnToggle);
