import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  VscPerson,
  VscBriefcase,
  VscWatch,
  VscCheck,
  VscAdd,
  VscDash,
  VscChevronDown,
  VscLock,
} from "react-icons/vsc";
import StarRatingSelector from "../../StarRatingSelector";

const VehicleCard = ({
  name,
  priceTotal,
  minTripPrice,
  maxPassengers,
  maxLuggage,
  maxWaitMinutes,
  waitingPricePerHour = 0,
  softDrink,
  amenities = [],
  refundHours,
  showCancellation = true,
  image,
  rating,
  isAvailable = true,
  isReturn,
  onSelect,
  adminActions,
  extrasConfig,
  initialExtras,
  onExtrasChange,
  showWarning,
}) => {
  const [extras, setExtras] = useState({
    luggages: {},
    childSeats: {},
    pets: {},
    wheelchair: 0,
    waitingHours: 0,
  });

  // Initialize extras from props if provided
  useEffect(() => {
    if (initialExtras) {
      setExtras(initialExtras);
    }
  }, [initialExtras]);

  const extraWaitingCost =
    (extras.waitingHours || 0) * (waitingPricePerHour || 0);

  // Calculate Extras Cost
  const calculateExtrasCost = () => {
    let total = 0;
    if (!extrasConfig) return 0;

    // Luggages
    if (extrasConfig.luggages?.chargeable) {
      Object.entries(extras.luggages || {}).forEach(([id, count]) => {
        const item = extrasConfig.luggages.items?.[id];
        if (item && item.active) {
          total += count * (item.pricePerItem || 0);
        }
      });
    }

    // Child Seats
    if (extrasConfig.childSeats?.chargeable) {
      Object.entries(extras.childSeats || {}).forEach(([id, count]) => {
        const item = extrasConfig.childSeats.items?.[id];
        if (item && item.active) {
          total += count * (item.pricePerItem || 0);
        }
      });
    }

    // Pets
    if (extrasConfig.pets?.chargeable) {
      if (typeof extras.pets === "object") {
        Object.entries(extras.pets || {}).forEach(([id, count]) => {
          const item = extrasConfig.pets.items?.[id];
          if (item && item.active) {
            total += count * (item.pricePerItem || 0);
          }
        });
      } else {
        total += (extras.pets || 0) * (extrasConfig.pets.pricePerItem || 0);
      }
    }

    // Wheelchair
    if (extrasConfig.wheelchair?.chargeable) {
      total +=
        (extras.wheelchair || 0) * (extrasConfig.wheelchair.pricePerItem || 0);
    }

    return total;
  };

  const extrasCost = calculateExtrasCost();
  const currentTotalPrice = priceTotal + extraWaitingCost + extrasCost;

  // Get selected extras names for display
  const getSelectedExtrasSummary = () => {
    if (!extrasConfig) return [];
    const summary = [];

    // Luggages
    Object.entries(extras.luggages || {}).forEach(([id, count]) => {
      if (count > 0) {
        const item = extrasConfig.luggages?.items?.[id];
        if (item) summary.push(`${item.name} (x${count})`);
      }
    });

    // Child Seats
    Object.entries(extras.childSeats || {}).forEach(([id, count]) => {
      if (count > 0) {
        const item = extrasConfig.childSeats?.items?.[id];
        if (item) summary.push(`${item.name} (x${count})`);
      }
    });

    // Pets
    if (typeof extras.pets === "object") {
      Object.entries(extras.pets || {}).forEach(([id, count]) => {
        if (count > 0) {
          const item = extrasConfig.pets?.items?.[id];
          if (item) summary.push(`${item.name} (x${count})`);
        }
      });
    } else if (extras.pets > 0) {
      summary.push(`Pets (x${extras.pets})`);
    }

    // Wheelchair
    if (extras.wheelchair > 0)
      summary.push(`Wheelchair (x${extras.wheelchair})`);

    return summary;
  };

  const extrasSummary = getSelectedExtrasSummary();

  const updateExtra = (category, itemId, value) => {
    const newExtras = { ...extras };
    if (itemId) {
      newExtras[category] = {
        ...extras[category],
        [itemId]: value,
      };
    } else {
      newExtras[category] = value;
    }
    setExtras(newExtras);
    onExtrasChange?.(newExtras);
  };

  const handleSelect = () => {
    onSelect({
      extraWaitingHours: extras.waitingHours || 0,
      extraWaitingCost,
      extras,
      extrasCost,
      extrasSummary,
      totalWithWait: currentTotalPrice,
    });
  };

  return (
    <motion.div
      whileHover={isAvailable ? { y: -8 } : {}}
      className={`bg-background1 border border-border1 rounded-3xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col ${
        !isAvailable
          ? "opacity-60 cursor-not-allowed grayscale-[0.5]"
          : "hover:shadow-2xl hover:shadow-main/10"
      }`}
    >
      {/* Image Container */}
      <div className="relative h-48 bg-background2/30 overflow-hidden flex items-center justify-center p-4">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-contain drop-shadow-xl"
          loading="lazy"
        />
        {!isAvailable && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center z-10">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-2">
              <VscLock className="text-white text-2xl" />
            </div>
            <p className="text-white text-[11px] font-black uppercase tracking-widest bg-red-600 px-3 py-1.5 rounded-lg shadow-lg">
              Not available at this time
            </p>
          </div>
        )}

        {adminActions && (
          <div className="absolute top-4 left-4 flex gap-2">{adminActions}</div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex flex-col gap-1 mb-2">
          <h3 className="text-lg font-bold text-foreground1">{name}</h3>
          <StarRatingSelector value={rating} readOnly size="text-sm" />
        </div>

        {showCancellation !== false && (
          <p className="text-xs text-foreground2 mb-6">
            Free cancellation up to{" "}
            <span className="text-foreground1 font-bold">
              {refundHours > 48 && refundHours % 24 === 0 
                ? `${refundHours / 24} days` 
                : `${refundHours} hours`}
            </span>{" "}
            before pickup
          </p>
        )}

        {/* Features */}
        <div className="features grid grid-cols-3 gap-2 mb-4">
          <div className="flex flex-col items-center justify-center p-2 bg-background2 rounded-2xl">
            <VscPerson className="text-main mb-1" />
            <span className="text-[11px] font-bold">{maxPassengers} Seats</span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-background2 rounded-2xl col-span-1">
            <VscBriefcase className="text-main mb-1" />
            <span className="text-[11px] font-bold leading-tight text-center">
              {typeof maxLuggage === "object" ? (
                <>
                  {maxLuggage?.small || 0}S / {maxLuggage?.medium || 0}M /{" "}
                  {maxLuggage?.large || 0}L
                </>
              ) : (
                <>{maxLuggage} Bags</>
              )}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center p-2 bg-background2 rounded-2xl">
            <VscWatch className="text-main mb-1" />
            <span className="text-[11px] font-bold">
              {maxWaitMinutes}m Wait
            </span>
          </div>
        </div>

        {showWarning && (
          <div className="mb-4 bg-orange-100 dark:bg-orange-900/20 px-3 py-2 rounded-lg border border-orange-200 dark:border-orange-800">
            <p className="text-[11px] leading-tight text-orange-600 dark:text-orange-400 font-bold flex items-center gap-1">
              ⚠️ May not fit all luggage
            </p>
          </div>
        )}
        {isAvailable && (amenities?.length > 0 || softDrink) && (
          <div className="flex flex-wrap items-end gap-2 mb-2">
            {amenities?.length > 0 ? (
              amenities.map((item, idx) => (
                <div
                  key={idx}
                  className="text-[10px] px-3 py-1 font-bold flex items-center gap-1"
                >
                  <VscCheck className="text-xs text-green-500" />
                  {item}
                </div>
              ))
            ) : softDrink ? (
              <div className="text-[10px] px-3 py-1 font-bold flex items-center gap-1">
                <VscCheck className="text-xs text-green-500" />
                FREE SOFT DRINK
              </div>
            ) : null}
          </div>
        )}

        {/* Price & Action */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-border1">
          <div>
            <div className="flex flex-col">
              {((extras.waitingHours || 0) > 0 || extrasCost > 0) && (
                <div className="flex flex-col mb-1 italic">
                  <span className="text-[10px] text-foreground2">
                    Base: ${priceTotal.toFixed(2)}
                  </span>
                  {(extras.waitingHours || 0) > 0 && (
                    <span className="text-[10px] text-green-600 font-bold">
                      Wait: +${extraWaitingCost.toFixed(2)}
                    </span>
                  )}
                  {extrasCost > 0 && (
                    <div className="flex flex-col">
                      {extrasSummary.map((line, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] text-green-600 font-bold leading-tight"
                        >
                          + {line}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <p className="text-[10px] text-foreground2 uppercase font-bold tracking-wider">
                Total Price
              </p>
              <p className="text-2xl font-black text-main">
                ${currentTotalPrice.toFixed(2)}
              </p>
            </div>
            {isReturn && (
              <span className="text-main font-bold text-[10px]">
                (Round Trip)
              </span>
            )}
          </div>
          <motion.button
            whileHover={isAvailable ? { scale: 1.05 } : {}}
            whileTap={isAvailable ? { scale: 0.95 } : {}}
            onClick={isAvailable ? handleSelect : undefined}
            disabled={!isAvailable}
            className={`font-bold px-8 py-3 rounded-2xl transition-colors shadow-lg ${
              isAvailable
                ? "bg-foreground1 hover:bg-main text-background1 shadow-foreground1/10 cursor-pointer"
                : "bg-background2 text-foreground2 cursor-not-allowed opacity-50"
            }`}
          >
            {isAvailable ? "Select" : "Booked"}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default VehicleCard;
