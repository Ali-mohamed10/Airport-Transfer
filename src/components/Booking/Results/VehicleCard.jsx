import React, { useState, useEffect } from "react";
import {
  VscPerson,
  VscBriefcase,
  VscWatch,
  VscCheck,
  VscLock,
} from "react-icons/vsc";
import StarRatingSelector from "../../StarRatingSelector";

const VehicleCard = ({
  name,
  priceTotal,
  tripBasePrice,
  returnDiscountAmount,
  returnDiscountPercentage,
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
  showWarning,
  isGovUnavailable,
  pickupGovName,
  blockEndDate,
  blockEndTime,
  nextAvailableTime,
  userPickupTime,
  isMaintenance,
}) => {
  const [extras, setExtras] = useState({
    luggages: {},
    childSeats: {},
    pets: {},
    wheelchair: 0,
    waitingHours: 0,
  });

  const [timeLeft, setTimeLeft] = useState(null);
  const [localAvailable, setLocalAvailable] = useState(isAvailable);

  useEffect(() => {
    setLocalAvailable(isAvailable);
  }, [isAvailable]);

  useEffect(() => {
    // STEP 5 & 9: ALWAYS calculate from blockedEnd (true unlock time)
    let endTimestamp = null;

    if (nextAvailableTime instanceof Date) {
      endTimestamp = nextAvailableTime.getTime();
    } else if (typeof nextAvailableTime === 'number') {
      endTimestamp = nextAvailableTime;
    } else if (blockEndDate && blockEndTime) {
      // Fallback to manual blocks if nextAvailableTime is not provided
      endTimestamp = new Date(`${blockEndDate}T${blockEndTime}:00`).getTime();
    }

    if (isAvailable || !endTimestamp) {
      setTimeLeft(null);
      return;
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = endTimestamp - now;

      if (diff <= 0) {
        // STEP 7: If diff <= 0 -> re-check availability immediately
        setTimeLeft(null);
        setLocalAvailable(true);
      } else {
        if (isMaintenance) {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          // const seconds = Math.floor((diff % (1000 * 60)) / 1000);

          let timeStr = "( ";
          if (days > 0) timeStr += `${days} ${days === 1 ? 'day' : 'days'} : `;
          if (hours > 0 || days > 0) timeStr += `${hours} ${hours === 1 ? 'hour' : 'hours'} : `;
          timeStr += `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} : `;
          // timeStr += `${seconds} ${seconds === 1 ? 'second' : 'seconds'} )`;

          setTimeLeft({
            display: timeStr,
            status: "timer",
            isCountdown: true
          });
        } else {
          // Normal time format for booking conflicts (though it might not be used since we use the suggestion box)
          const date = new Date(endTimestamp);
          const timeStr = date.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          });

          setTimeLeft({
            display: timeStr,
            status: "timer",
            isCountdown: false
          });
        }
      }
    };

    updateTimer();
    // Keep interval only to check when it becomes available to enable the button
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isAvailable, nextAvailableTime, blockEndDate, blockEndTime, userPickupTime]);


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
        if (item && item.active && !item.isFree) {
          total += count * (item.pricePerItem || 0);
        }
      });
    }

    // Child Seats
    if (extrasConfig.childSeats?.chargeable) {
      Object.entries(extras.childSeats || {}).forEach(([id, count]) => {
        const item = extrasConfig.childSeats.items?.[id];
        if (item && item.active && !item.isFree) {
          total += count * (item.pricePerItem || 0);
        }
      });
    }

    // Pets
    if (extrasConfig.pets?.chargeable) {
      if (typeof extras.pets === "object") {
        Object.entries(extras.pets || {}).forEach(([id, count]) => {
          const item = extrasConfig.pets.items?.[id];
          if (item && item.active && !item.isFree) {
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
        if (item) {
          const price = (extrasConfig.luggages?.chargeable && !item.isFree) ? (item.pricePerItem || 0) * count : 0;
          const priceStr = price > 0 ? ` ($${price.toFixed(2)})` : " (Free)";
          summary.push(`${item.name} (x${count})${priceStr}`);
        }
      }
    });

    // Child Seats
    Object.entries(extras.childSeats || {}).forEach(([id, count]) => {
      if (count > 0) {
        const item = extrasConfig.childSeats?.items?.[id];
        if (item) {
          const price = (extrasConfig.childSeats?.chargeable && !item.isFree) ? (item.pricePerItem || 0) * count : 0;
          const priceStr = price > 0 ? ` ($${price.toFixed(2)})` : " (Free)";
          summary.push(`${item.name} (x${count})${priceStr}`);
        }
      }
    });

    // Pets
    if (typeof extras.pets === "object") {
      Object.entries(extras.pets || {}).forEach(([id, count]) => {
        if (count > 0) {
          const item = extrasConfig.pets?.items?.[id];
          if (item) {
            const price = (extrasConfig.pets?.chargeable && !item.isFree) ? (item.pricePerItem || 0) * count : 0;
            const priceStr = price > 0 ? ` ($${price.toFixed(2)})` : " (Free)";
            summary.push(`${item.name} (x${count})${priceStr}`);
          }
        }
      });
    } else if (extras.pets > 0) {
      const price = extrasConfig.pets?.chargeable ? (extras.pets || 0) * (extrasConfig.pets.pricePerItem || 0) : 0;
      const priceStr = price > 0 ? ` ($${price.toFixed(2)})` : " (Free)";
      summary.push(`Pets (x${extras.pets})${priceStr}`);
    }

    // Wheelchair
    if (extras.wheelchair > 0) {
      const price = extrasConfig.wheelchair?.chargeable ? (extras.wheelchair || 0) * (extrasConfig.wheelchair.pricePerItem || 0) : 0;
      const priceStr = price > 0 ? ` ($${price.toFixed(2)})` : " (Free)";
      summary.push(`Wheelchair (x${extras.wheelchair})${priceStr}`);
    }

    return summary;
  };

  const extrasSummary = getSelectedExtrasSummary();

  const getSmartSuggestion = () => {
    if (isAvailable || !nextAvailableTime || !userPickupTime || isMaintenance) return null;

    const suggested = nextAvailableTime instanceof Date ? nextAvailableTime : new Date(nextAvailableTime);
    const user = new Date(userPickupTime);

    const diffMs = suggested.getTime() - user.getTime();
    if (diffMs <= 0) return null;

    const totalMinutes = Math.ceil(diffMs / (1000 * 60));
    let timeDiffStr = "";

    if (totalMinutes < 60) {
      timeDiffStr = `${totalMinutes} ${totalMinutes === 1 ? 'minute' : 'minutes'} later`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      if (mins === 0) {
        timeDiffStr = `${hours} ${hours === 1 ? 'hour' : 'hours'} later`;
      } else {
        timeDiffStr = `${hours}h ${mins}m later`;
      }
    }

    const availableAtStr = suggested.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    return {
      message: `Adjust pickup time ${timeDiffStr}`,
      availableAt: `Available from ${availableAtStr}`
    };
  };

  const suggestion = getSmartSuggestion();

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
    <div
      className={`h-full flex-1 w-full bg-background1 border border-border1 rounded-3xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col ${!localAvailable
        ? "opacity-60 cursor-not-allowed grayscale-[0.5]"
        : "hover:shadow-2xl hover:shadow-main/10 hover:-translate-y-2"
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
        {!localAvailable && (
          <div className="absolute top-4 right-4 z-20 bg-red-600/90 border border-red-500/50 p-2 rounded-xl shadow-xl">
            <VscLock className="text-white text-xl" />
          </div>
        )}
        {adminActions && (
          <div className="absolute top-4 left-4 flex gap-2">{adminActions}</div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        {!localAvailable && (
          <div className="mb-6 flex flex-col gap-2">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 px-4 py-3 rounded-2xl flex flex-col gap-1">
              <p className="text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                {isGovUnavailable
                  ? `Unavailable in ${pickupGovName || 'this area'}`
                  : isMaintenance
                    ? "Not available now"
                    : "Time Slot Conflict"}
              </p>

              {isMaintenance && timeLeft?.isCountdown && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-foreground2 uppercase font-bold tracking-tight">Available in</span>
                  <span className="text-foreground1 font-black text-xs">
                    {timeLeft.display}
                  </span>
                </div>
              )}
            </div>

            {suggestion && !isMaintenance && (
              <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30 px-4 py-3 rounded-2xl flex flex-col gap-1">
                <p className="text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-wider">
                  Suggestion: {suggestion.message}
                </p>
                <p className="text-foreground2 font-bold text-[10px]">
                  ({suggestion.availableAt})
                </p>
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col gap-1 mb-4 min-h-[56px]">
          <h3 className="text-lg font-bold text-foreground1 line-clamp-2 leading-tight">{name}</h3>
          <StarRatingSelector value={rating} readOnly size="text-sm" />
        </div>

        <div className="min-h-[32px] mb-6">
          {showCancellation !== false && (
            <p className="text-xs text-foreground2">
              Free cancellation up to{" "}
              <span className="text-foreground1 font-bold">
                {refundHours > 48 && refundHours % 24 === 0
                  ? `${refundHours / 24} days`
                  : `${refundHours} hours`}
              </span>{" "}
              before pickup
            </p>
          )}
        </div>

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
                  className="text-[12px] px-3 py-1 font-bold flex items-center gap-1"
                >
                  <VscCheck className="text-sm font-black text-green-500" />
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
        <div className="mt-auto flex items-end justify-between pt-4 border-t border-border1">
          <div>
            <div className="flex flex-col">
              {((extras.waitingHours || 0) > 0 || extrasCost > 0 || returnDiscountAmount > 0) && (
                <div className="flex flex-col mb-1 italic">
                  <span className="text-foreground2">
                    Base: ${(tripBasePrice || priceTotal).toFixed(2)}
                  </span>
                  {returnDiscountAmount > 0 && (
                    <span className="text-green-600 text-xs font-semibold">
                      Return Discount ({returnDiscountPercentage}%): -${returnDiscountAmount.toFixed(2)}
                    </span>
                  )}
                  {(extras.waitingHours || 0) > 0 && (
                    <span className="text-green-600 text-xs font-semibold">
                      Wait ({extras.waitingHours} hours): +${extraWaitingCost.toFixed(2)}
                    </span>
                  )}
                  {extrasCost > 0 && (
                    <div className="flex flex-col">
                      {extrasSummary.map((line, idx) => (
                        <span
                          key={idx}
                          className="text-green-600 text-xs font-semibold"
                        >
                          + {line}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
        <div className="flex flex-wrap mt-3">
          <div className="flex justify-between w-full items-center gap-4">
            <div className="flex flex-col">
              <p className="text-foreground2 uppercase font-bold tracking-wider">
                Total Price
              </p>
              <p className="text-2xl font-black text-main">
                ${currentTotalPrice.toFixed(2)}
              </p>
            </div>
            <button
              onClick={localAvailable ? handleSelect : undefined}
              disabled={!localAvailable}
              className={`font-bold px-8 py-3 translate-y-4 rounded-2xl transition-all duration-300 shadow-lg ${localAvailable
                ? "bg-foreground1 hover:bg-main hover:scale-105 active:scale-95 text-background1 shadow-foreground1/10 cursor-pointer"
                : "bg-background2 text-foreground2 cursor-not-allowed opacity-50"
                }`}
            >
              {localAvailable
                ? "Select"
                : isGovUnavailable
                  ? "Unavailable"
                  : timeLeft
                    ? "Soon"
                    : "Booked"}
            </button>
          </div>
          {isReturn && (
            <span className="text-main font-bold text-[10px]">
              (Round Trip)
            </span>
          )}
        </div>
      </div>

    </div>
  );
};

export default React.memo(VehicleCard);
