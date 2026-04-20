import { motion } from "framer-motion";
import { FaApple, FaGooglePlay } from "react-icons/fa";

/**
 * AppDownloadButtons Component
 * Reusable buttons for App Store and Google Play downloads.
 */
const AppDownloadButtons = ({ className = "", variant = "dark" }) => {
  const buttonVariants = {
    hover: { scale: 1.05, transition: { duration: 0.2 } },
    tap: { scale: 0.95 },
  };

  const isWhite = variant === "white";
  const btnClass = `flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg transition-colors w-[150px] ${
    isWhite
      ? "bg-white text-gray-900 hover:bg-gray-100"
      : "bg-foreground1 text-background1"
  }`;

  return (
    <div className={`download-app flex flex-wrap gap-3 ${className}`}>
      {/* App Store Button */}
      <div className="relative group flex-1 min-w-[140px] max-w-[150px]">
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-main uppercase whitespace-nowrap">
          (SOON)
        </span>
        <motion.a
          href="#"
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          className={btnClass}
          aria-label="Download from App Store"
        >
          <div className="w-6 flex justify-center">
            <FaApple className="text-2xl" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase leading-none opacity-80 whitespace-nowrap">
              Download on the
            </p>
            <p className="text-sm font-semibold leading-none mt-1 whitespace-nowrap">App Store</p>
          </div>
        </motion.a>
      </div>

      {/* Google Play Button */}
      <div className="relative group flex-1 min-w-[140px] max-w-[150px]">
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-main uppercase whitespace-nowrap">
          (SOON)
        </span>
        <motion.a
          href="#"
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          className={btnClass}
          aria-label="Download from Google Play"
        >
          <div className="w-6 flex justify-center">
            <FaGooglePlay className="text-xl" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase leading-none opacity-80 whitespace-nowrap">
              Get it on
            </p>
            <p className="text-sm font-semibold leading-none mt-1 whitespace-nowrap">
              Google Play
            </p>
          </div>
        </motion.a>
      </div>
    </div>
  );
};

export default AppDownloadButtons;
