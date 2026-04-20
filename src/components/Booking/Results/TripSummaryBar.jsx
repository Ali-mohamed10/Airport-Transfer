import { motion } from "framer-motion";
import { VscLocation, VscWatch, VscInfo } from "react-icons/vsc";
import { formatDuration } from "../../../utils/mapUtils";

const TripSummaryBar = ({ from, to, distance, duration }) => {
  // Ensure legacy durations (e.g. "125 mins") are also formatted correctly to hours/minutes
  const parsedMins = parseInt(duration, 10);
  const displayDuration =
    parsedMins &&
    !isNaN(parsedMins) &&
    (typeof duration === "number" || !duration.toString().includes("h"))
      ? formatDuration(parsedMins)
      : duration;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-background1 border border-border1 rounded-3xl p-6 mb-8 shadow-xl shadow-main/5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Route Info */}
        <div className="flex-1 space-y-4">
          <div className="flex items-start gap-3">
            <div className="mt-1 p-1.5 bg-green-500/10 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
            </div>
            <div>
              <p className="text-xs text-foreground2 uppercase tracking-tight font-medium">
                Pickup
              </p>
              <p className="text-foreground1 font-semibold line-clamp-1">
                {from}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-1 p-1.5 bg-main/10 rounded-full">
              <div className="w-2 h-2 bg-main rounded-full" />
            </div>
            <div>
              <p className="text-xs text-foreground2 uppercase tracking-tight font-medium">
                Destination
              </p>
              <p className="text-foreground1 font-semibold line-clamp-1">
                {to}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap bg-background2/50 p-4 rounded-2xl gap-8">
          <div className="flex items-center gap-3">
            <VscLocation className="text-main text-2xl" />
            <div>
              <p className="text-[10px] text-foreground2 uppercase font-bold">
                Distance
              </p>
              <p className="text-sm font-bold text-foreground1">
                {distance} km
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <VscWatch className="text-main text-2xl" />
            <div>
              <p className="text-[10px] text-foreground2 uppercase font-bold">
                Duration
              </p>
              <p className="text-sm font-bold text-foreground1">
                {displayDuration}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TripSummaryBar;
