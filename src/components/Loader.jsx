import { FaCarSide } from "react-icons/fa";

export default function Loader() {
  return (
    <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-background1 transition-opacity duration-500">
      <div className="relative flex flex-col items-center">
        {/* Car Icon with "Vibration" Animation */}
        <div className="relative animate-bounce-slow">
          <FaCarSide className="text-7xl md:text-8xl text-main drop-shadow-[0_10px_10px_rgba(21,114,211,0.3)]" />
          
          {/* Exhaust Smoke Particles */}
          <div className="absolute -left-2 bottom-2 flex gap-1">
            <div className="w-2 h-2 bg-main/20 rounded-full animate-ping delay-75"></div>
            <div className="w-1.5 h-1.5 bg-main/10 rounded-full animate-ping delay-150"></div>
          </div>
        </div>

        {/* Road / Driving Line Animation */}
        <div className="mt-8 relative w-48 h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div className="absolute top-0 left-0 h-full w-24 bg-main rounded-full animate-drive shadow-[0_0_15px_rgba(21,114,211,0.5)]"></div>
        </div>

        {/* Loading Text */}
        <div className="mt-6 flex flex-col items-center gap-2">
          <span className="text-foreground1 font-black tracking-[0.2em] uppercase text-sm animate-pulse">
            Loading Experience
          </span>
          <div className="flex gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-main animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-main animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-main animate-bounce"></div>
          </div>
        </div>
      </div>

      {/* Global CSS for the custom drive animation */}
      <style>{`
        @keyframes drive {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-drive {
          animation: drive 1.5s infinite linear;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 0.8s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
