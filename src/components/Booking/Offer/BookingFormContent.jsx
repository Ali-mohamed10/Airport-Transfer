import { useState, useEffect, useMemo } from "react";
import { HiMinus, HiPlus, HiChevronDown, HiOutlineCalendar, HiChevronLeft, HiChevronRight, HiOutlineClock } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { resolveIcon } from "../../../utils/iconResolver";
import GoogleLocationInput from "../../location/GoogleLocationInput";
import TimePicker from "../TimePicker";

const isTimeInRange = (time, start, end) => {
  if (!time || !start || !end) return true;
  const [timeH, timeM] = time.split(":").map(Number);
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  const timeMins = timeH * 60 + timeM;
  const startMins = startH * 60 + startM;
  const endMins = endH * 60 + endM;
  if (endMins < startMins) {
    return timeMins >= startMins || timeMins <= endMins;
  }
  return timeMins >= startMins && timeMins <= endMins;
};

const formatTime12h = (timeStr) => {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${m} ${ampm}`;
};

const BookingFormContent = ({ offer, isInline = false }) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(null);
  const [pickupLocation, setPickupLocation] = useState(null);
  const [dropoffLocation, setDropoffLocation] = useState(null);
  const [pickupTime, setPickupTime] = useState("");
  const [tickets, setTickets] = useState({});
  const [selectedExtras, setSelectedExtras] = useState({});
  const [selectedUpgrades, setSelectedUpgrades] = useState({});
  const [dateError, setDateError] = useState("");
  const [pickupLocationError, setPickupLocationError] = useState("");
  const [dropoffLocationError, setDropoffLocationError] = useState("");
  const [waitHours, setWaitHours] = useState(0);
  const [isCalendarOpen, setIsCalendarOpen] = useState(isInline); // Open by default if in modal, closed if inline
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (!offer?.pricingTiers) return;
    const timer = setTimeout(() => {
      setHasLoaded(false);
      const savedDraft = localStorage.getItem(`booking_draft_${offer.id}`);

      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);

          const now = Date.now();
          const twoHours = 2 * 60 * 60 * 1000;

          if (parsed.updatedAt && now - parsed.updatedAt > twoHours) {
            localStorage.removeItem(`booking_draft_${offer.id}`);
            const initialTickets = {};
            offer.pricingTiers.forEach((tier) => {
              initialTickets[tier.id] = 0;
            });
            setTickets(initialTickets);
            setSelectedExtras({});
            setSelectedUpgrades({});
            setSelectedDate(null);
            setWaitHours(0);
          } else {
            const initialTickets = { ...parsed.tickets };
            // Ensure all tiers are present even if not in localStorage
            offer.pricingTiers.forEach((tier) => {
              if (initialTickets[tier.id] === undefined) {
                initialTickets[tier.id] = 0;
              }
            });

            setTickets(initialTickets);
            setSelectedExtras(parsed.selectedExtras || {});
            setSelectedUpgrades(parsed.selectedUpgrades || {});
            setSelectedDate(parsed.selectedDate ? new Date(parsed.selectedDate) : null);
            setPickupLocation(parsed.pickupLocation || null);
            setDropoffLocation(parsed.dropoffLocation || null);
            setPickupTime(parsed.pickupTime || "");
            setWaitHours(parsed.waitHours || 0);
          }
        } catch (e) {
          console.error("Failed to parse saved draft", e);
          const initialTickets = {};
          offer.pricingTiers.forEach((tier) => {
            initialTickets[tier.id] = 0;
          });
          setTickets(initialTickets);
          setSelectedExtras({});
          setSelectedUpgrades({});
          setSelectedDate(null);
          setWaitHours(0);
        }
      } else {
        const initialTickets = {};
        offer.pricingTiers.forEach((tier) => {
          initialTickets[tier.id] = 0;
        });
        setTickets(initialTickets);
        setSelectedExtras({});
        setSelectedUpgrades({});
        setSelectedDate(null);
        setPickupLocation(null);
        setDropoffLocation(null);
        setPickupTime("");
        setWaitHours(0);
      }
      setDateError("");
      setHasLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [offer]);

  useEffect(() => {
    if (offer?.id && hasLoaded) {
      const draft = {
        selectedDate: selectedDate ? selectedDate.toISOString() : null,
        tickets,
        selectedExtras,
        selectedUpgrades,
        pickupLocation,
        dropoffLocation,
        pickupTime,
        waitHours,
        updatedAt: Date.now(),
      };
      localStorage.setItem(`booking_draft_${offer.id}`, JSON.stringify(draft));
    }
  }, [selectedDate, tickets, selectedExtras, selectedUpgrades, pickupLocation, dropoffLocation, pickupTime, waitHours, offer?.id, hasLoaded]);

  const handleExtraQuantityChange = (id, delta) => {
    setSelectedExtras((prev) => {
      const current = prev[id] || 0;
      const next = current + delta;
      if (next < 0) return prev;
      return { ...prev, [id]: next };
    });
  };

  const handleUpgradeQuantityChange = (id, delta) => {
    setSelectedUpgrades((prev) => {
      const current = prev[id] || 0;
      const next = current + delta;
      if (next < 0) return prev;
      return { ...prev, [id]: next };
    });
  };

  // Arabic aliases for governorate name matching
  const GOV_ALIASES = useMemo(() => ({
    "Cairo": ["cairo", "القاهرة", "cairo governorate", "محافظة القاهرة"],
    "Alexandria": ["alexandria", "الإسكندرية", "الاسكندرية", "alexandria governorate", "محافظة الإسكندرية"],
    "Giza": ["giza", "الجيزة", "giza governorate", "محافظة الجيزة"],
    "Dakahlia": ["dakahlia", "الدقهلية", "محافظة الدقهلية"],
    "Red Sea": ["red sea", "البحر الأحمر", "محافظة البحر الأحمر"],
    "Beheira": ["beheira", "البحيرة", "محافظة البحيرة"],
    "Fayoum": ["fayoum", "الفيوم", "محافظة الفيوم"],
    "Gharbiya": ["gharbiya", "الغربية", "محافظة الغربية"],
    "Ismailia": ["ismailia", "الإسماعيلية", "الاسماعيلية", "محافظة الإسماعيلية"],
    "Menofia": ["menofia", "المنوفية", "محافظة المنوفية"],
    "Minya": ["minya", "المنيا", "محافظة المنيا"],
    "Qalyubia": ["qalyubia", "القليوبية", "محافظة القليوبية"],
    "New Valley": ["new valley", "الوادي الجديد", "محافظة الوادي الجديد"],
    "Sharqia": ["sharqia", "الشرقية", "محافظة الشرقية"],
    "Suez": ["suez", "السويس", "محافظة السويس"],
    "Aswan": ["aswan", "أسوان", "محافظة أسوان"],
    "Assiut": ["assiut", "أسيوط", "محافظة أسيوط"],
    "Beni Suef": ["beni suef", "بني سويف", "محافظة بني سويف"],
    "Port Said": ["port said", "بورسعيد", "محافظة بورسعيد"],
    "Damietta": ["damietta", "دمياط", "محافظة دمياط"],
    "South Sinai": ["south sinai", "جنوب سيناء", "محافظة جنوب سيناء"],
    "Kafr El Sheikh": ["kafr el sheikh", "كفر الشيخ", "محافظة كفر الشيخ"],
    "Matrouh": ["matrouh", "مطروح", "مرسى مطروح", "محافظة مطروح"],
    "Luxor": ["luxor", "الأقصر", "محافظة الأقصر"],
    "Qena": ["qena", "قنا", "محافظة قنا"],
    "North Sinai": ["north sinai", "شمال سيناء", "محافظة شمال سيناء"],
    "Sohag": ["sohag", "سوهاج", "محافظة سوهاج"],
  }), []);

  const handlePickupLocationSelect = (locationData) => {
    setPickupLocationError("");
    if (!locationData) {
      setPickupLocation(null);
      return;
    }

    if (offer?.allowedPickupGovernorates && offer.allowedPickupGovernorates.length > 0) {
      const address = (locationData.address || "").toLowerCase();
      const govField = (locationData.governorate || "").toLowerCase();

      const isValid = offer.allowedPickupGovernorates.some((gov) => {
        const aliases = GOV_ALIASES[gov] || [gov.toLowerCase()];
        // Check structured governorate field first
        if (aliases.some((alias) => govField.includes(alias))) return true;
        // Fallback: check full address string
        return aliases.some((alias) => address.includes(alias));
      });
      
      if (!isValid) {
        setPickupLocation(null);
        setPickupLocationError(`Pickup is only available in: ${offer.allowedPickupGovernorates.join(', ')}`);
        return;
      }
    }

    setPickupLocation(locationData);
  };

  const handleDropoffLocationSelect = (locationData) => {
    setDropoffLocationError("");
    if (!locationData) {
      setDropoffLocation(null);
      return;
    }
    setDropoffLocation(locationData);
  };

  const handleTicketChange = (tier, delta) => {
    const { id, label } = tier;
    
    // Parse range like "8-15"
    const rangeMatch = label.match(/(\d+)\s*-\s*(\d+)/);
    let min = 1;
    let max = 999;

    if (rangeMatch) {
      min = parseInt(rangeMatch[1]);
      max = parseInt(rangeMatch[2]);
    } else {
      const upToMatch = label.match(/up to\s*(\d+)/i);
      if (upToMatch) {
        max = parseInt(upToMatch[1]);
      } else {
        const singleMatch = label.match(/(\d+)/);
        if (singleMatch) {
          max = parseInt(singleMatch[1]);
        }
      }
    }

    setTickets((prev) => {
      const current = prev[id] || 0;
      let next;

      if (delta > 0) {
        // Adding
        if (current === 0) {
          next = min;
        } else {
          next = Math.min(current + delta, max);
        }
      } else {
        // Subtracting
        if (current <= min) {
          next = 0;
        } else {
          next = Math.max(current + delta, 0);
        }
      }

      return { ...prev, [id]: next };
    });
  };

  const blockedDates = offer?.blockedDates;
  const excludeDateIntervals = useMemo(() => {
    if (!blockedDates || blockedDates.length === 0) return [];
    return blockedDates.map((range) => {
      const start = new Date(range.from);
      start.setHours(0, 0, 0, 0);
      const end = new Date(range.to);
      end.setHours(23, 59, 59, 999);
      return { start, end };
    });
  }, [blockedDates]);

  const availableDates = offer?.availableDates;
  const includeDateIntervals = useMemo(() => {
    if (!availableDates || availableDates.length === 0) return null;
    return availableDates.map((range) => {
      const start = new Date(range.from);
      start.setHours(0, 0, 0, 0);
      const end = new Date(range.to);
      end.setHours(23, 59, 59, 999);
      return { start, end };
    });
  }, [availableDates]);

  const getDayClassName = (date) => {
    date.setHours(0, 0, 0, 0);
    const isExcluded = excludeDateIntervals.some((interval) => {
      return date >= interval.start && date <= interval.end;
    });
    const isIncluded = includeDateIntervals === null || includeDateIntervals.some((interval) => {
      return date >= interval.start && date <= interval.end;
    });

    const isBlocked = isExcluded || !isIncluded;
    return isBlocked ? "text-gray-400 opacity-50 bg-gray-50 pointer-events-none" : "";
  };

  const renderDayContents = (day, date) => {
    date.setHours(0, 0, 0, 0);
    const isExcluded = excludeDateIntervals.some((interval) => {
      return date >= interval.start && date <= interval.end;
    });
    const isIncluded = includeDateIntervals === null || includeDateIntervals.some((interval) => {
      return date >= interval.start && date <= interval.end;
    });

    const isBlocked = isExcluded || !isIncluded;
    const isPast = date < new Date().setHours(0, 0, 0, 0);

    if (isBlocked) {
      return (
        <span className="relative flex items-center justify-center w-full h-full text-gray-400">
          {day}
          <div className="absolute top-1/2 -translate-x-1/2 left-1/2 -translate-y-1/2 w-[20px] h-[1px] bg-red-600  opacity-80" />
        </span>
      );
    }

    if (isPast) {
      return <span className="text-gray-300">{day}</span>;
    }

    const minPrice = offer?.pricingTiers?.length > 0
      ? Math.min(...offer.pricingTiers.map(t => Number(t.price) || 0))
      : null;

    return (
      <div className="flex flex-col items-center justify-center h-full w-full py-1">
        <span className="text-sm font-bold text-gray-900">{day}</span>
        {minPrice !== null && minPrice > 0 && (
          <div className="flex flex-col items-center mt-0.5">
            <span className="text-[9px] text-green-600 dark:text-green-400 font-bold leading-none">From</span>
            <span className="text-[10px] text-green-600 dark:text-green-400 font-black leading-none">${minPrice}</span>
          </div>
        )}
      </div>
    );
  };

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setDateError("");
    setIsCalendarOpen(false);
  };

  const totalPrice = useMemo(() => {
    if (!offer?.pricingTiers) return 0;
    let total = 0;
    offer.pricingTiers.forEach((tier) => {
      const qty = tickets[tier.id] || 0;
      total += qty * (Number(tier.price) || 0);
    });

    // Add extras
    if (offer?.extras) {
      offer.extras.forEach(extra => {
        const qty = selectedExtras[extra.id] || 0;
        total += qty * (Number(extra.price) || 0);
      });
    }

    // Add upgrades
    if (offer?.upgrades) {
      offer.upgrades.forEach(upgrade => {
        const qty = selectedUpgrades[upgrade.id] || 0;
        total += qty * (Number(upgrade.price) || 0);
      });
    }

    // Add wait time
    if (offer?.allowWaitTime && offer?.pricePerHour) {
      total += waitHours * (Number(offer.pricePerHour) || 0);
    }

    return total;
  }, [offer, tickets, selectedExtras, selectedUpgrades, waitHours]);

  const totalTickets = useMemo(() => {
    return Object.values(tickets).reduce((sum, qty) => sum + qty, 0);
  }, [tickets]);

  const handleCheckout = () => {
    if (!selectedDate || dateError) return;
    if (totalTickets === 0) return;
    if (!pickupLocation || !pickupTime) return;
    
    if (offer?.hasDropoff && !dropoffLocation) {
      setDropoffLocationError("Please select a drop-off location");
      return;
    }

    if (offer?.availableTimeFrom && offer?.availableTimeTo) {
      if (!isTimeInRange(pickupTime, offer.availableTimeFrom, offer.availableTimeTo)) {
        alert(
          `Please select a pickup time between ${formatTime12h(offer.availableTimeFrom)} and ${formatTime12h(offer.availableTimeTo)}.`
        );
        return;
      }
    }

    const selectedTiers = offer.pricingTiers
      .filter((tier) => tickets[tier.id] > 0)
      .map((tier) => ({
        ...tier,
        quantity: tickets[tier.id],
      }));

    const selectedExtrasList = (offer.extras || [])
      .filter((extra) => selectedExtras[extra.id] > 0)
      .map(extra => ({ ...extra, quantity: selectedExtras[extra.id] }));

    const selectedUpgradesList = (offer.upgrades || [])
      .filter((upgrade) => selectedUpgrades[upgrade.id] > 0)
      .map(upgrade => ({ ...upgrade, quantity: selectedUpgrades[upgrade.id] }));

    const isMeetAndGreet = window.location.pathname.includes("meet-&-greet");
    const checkoutPath = isMeetAndGreet ? "/meet-&-greet-checkout" : "/offer-checkout";

    navigate(checkoutPath, {
      state: {
        offer,
        bookingDetails: {
          date: format(selectedDate, 'yyyy-MM-dd'),
          tickets: selectedTiers,
          extras: [...selectedExtrasList, ...selectedUpgradesList],
          totalPrice,
          totalTickets,
          pickupLocation,
          dropoffLocation,
          pickupTime,
          waitHours: offer.allowWaitTime ? waitHours : 0,
          pricePerHour: offer.allowWaitTime ? Number(offer.pricePerHour) : 0,
        },
      },
    });
  };

  return (
    <div className={`space-y-6 ${isInline ? "p-4" : "p-5 md:p-8"}`}>
      {/* Custom styles for DatePicker */}
      <style>{`
        .offer-datepicker-wrapper { width: 100%; }
        .offer-datepicker {
          width: 100%;
          border: 1px solid var(--color-border1);
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          background-color: var(--color-background2);
          color: var(--color-foreground1);
          outline: none;
          transition: all 0.2s;
        }
        .offer-datepicker:focus { border-color: var(--color-main); box-shadow: 0 0 0 1px var(--color-main); }
        
        /* Grid Style Calendar */
        .react-datepicker {
          font-family: inherit;
          border: 1px solid #d1e2f0 !important;
          border-radius: 0.5rem !important;
          background-color: #fff !important;
          width: 100% !important;
          display: block !important;
        }
        .react-datepicker__month-container { 
          width: 100% !important; 
          float: none !important;
        }
        .react-datepicker__header {
          background-color: #fff !important;
          border-bottom: none !important;
          padding: 0 !important;
        }
        .react-datepicker__day-names {
          display: grid !important;
          grid-template-columns: repeat(7, 1fr) !important;
          border-bottom: 1px solid #d1e2f0 !important;
          margin: 0 !important;
          padding: 10px 0 !important;
        }
        .react-datepicker__day-name {
          color: #1e3a8a !important;
          font-weight: 800 !important;
          font-size: 0.85rem !important;
          width: auto !important;
          margin: 0 !important;
          text-transform: capitalize;
        }
        .react-datepicker__month {
          margin: 0 !important;
          display: grid !important;
          grid-template-rows: repeat(auto-fill, 1fr) !important;
        }
        .react-datepicker__week {
          display: grid !important;
          grid-template-columns: repeat(7, 1fr) !important;
          margin: 0 !important;
        }
        .react-datepicker__day {
          width: auto !important;
          height: 70px !important;
          margin: 0 !important;
          border: 0.5px solid #d1e2f0 !important;
          border-radius: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          background-color: #f8fbff;
          transition: all 0.2s;
        }
        .react-datepicker__day:hover {
          background-color: #eef6ff !important;
        }
        .react-datepicker__day--selected {
          background-color: #e0f2fe !important;
          border: 2px solid var(--color-main) !important;
          z-index: 10;
        }
        .react-datepicker__day--outside-month {
          background-color: #fff !important;
          opacity: 0.3;
        }
        .react-datepicker__day--disabled {
          background-color: #fff !important;
          color: #ccc !important;
          text-decoration: none !important;
        }
        .react-datepicker__day--keyboard-selected {
          background-color: transparent !important;
        }
      `}</style>

      {/* Transfer Details */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-foreground1">Transfer Details</h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="flex flex-col gap-1 w-full">
            <GoogleLocationInput
              label="Pickup Location"
              placeholder="Search for pickup address..."
              onSelect={handlePickupLocationSelect}
              value={pickupLocation}
              required
            />
            {pickupLocationError && (
              <div className="flex items-center gap-1.5 text-xs text-red-500 px-1 mt-1 animate-in fade-in slide-in-from-top-1">
                <span className="shrink-0 font-bold">!</span>
                <span>{pickupLocationError}</span>
              </div>
            )}
          </div>
          {offer?.hasDropoff && (
            <div className="flex flex-col gap-1 w-full animate-in fade-in duration-300">
              <GoogleLocationInput
                label="Drop-off Location"
                placeholder="Search for drop-off address..."
                onSelect={handleDropoffLocationSelect}
                value={dropoffLocation}
                required
              />
              {dropoffLocationError && (
                <div className="flex items-center gap-1.5 text-xs text-red-500 px-1 mt-1 animate-in fade-in slide-in-from-top-1">
                  <span className="shrink-0 font-bold">!</span>
                  <span>{dropoffLocationError}</span>
                </div>
              )}
            </div>
          )}
          <TimePicker
            label="Pickup Time"
            value={pickupTime}
            onChange={setPickupTime}
            minTime={offer?.availableTimeFrom}
            maxTime={offer?.availableTimeTo}
            required
          />
        </div>
      </div>

      <hr className="border-border1/50" />

      {/* Date Selection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground1">Select date</h3>
          {selectedDate && !isCalendarOpen && (
            <button
              onClick={() => setIsCalendarOpen(true)}
              className="text-main font-bold text-xs hover:underline flex items-center gap-1"
            >
              Change
              <HiChevronDown />
            </button>
          )}
        </div>

        <div className="relative w-full">
          {!isCalendarOpen ? (
            <div
              onClick={() => setIsCalendarOpen(true)}
              className={`w-full bg-background2 text-foreground1 border ${dateError ? "border-red-500" : "border-border1"
                } rounded-xl px-4 py-3 flex items-center justify-between cursor-pointer hover:border-main transition-all group`}
            >
              <div className="flex items-center gap-3">
                <HiOutlineCalendar className="text-lg text-main" />
                <span className="font-bold text-sm">
                  {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : "Select a date"}
                </span>
              </div>
              <HiChevronDown className={`text-lg text-foreground2 transition-transform duration-300 ${isCalendarOpen ? 'rotate-180' : ''}`} />
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <DatePicker
                selected={selectedDate}
                onChange={handleDateChange}
                minDate={new Date()}
                excludeDateIntervals={excludeDateIntervals}
                dayClassName={getDayClassName}
                renderDayContents={renderDayContents}
                placeholderText="Select a date"
                dateFormat="MMMM d, yyyy"
                className={`offer-datepicker ${dateError ? "border-red-500" : ""}`}
                wrapperClassName="offer-datepicker-wrapper"
                inline
                renderCustomHeader={({
                  date,
                  changeYear,
                  changeMonth,
                  decreaseMonth,
                  increaseMonth,
                  prevMonthButtonDisabled,
                  nextMonthButtonDisabled,
                }) => (
                  <div className="flex items-center justify-between px-4 py-6 border-b border-[#d1e2f0]">
                    <button
                      onClick={decreaseMonth}
                      disabled={prevMonthButtonDisabled}
                      type="button"
                      className="p-1 hover:bg-gray-100 rounded-full transition-colors text-main"
                    >
                      <HiChevronLeft className="text-3xl" />
                    </button>

                    <div className="flex gap-2">
                      <select
                        value={months[date.getMonth()]}
                        onChange={({ target: { value } }) => changeMonth(months.indexOf(value))}
                        className="bg-white border border-[#d1e2f0] rounded-lg px-3 py-1.5 font-bold text-[#1e3a8a] outline-none cursor-pointer hover:border-main transition-colors appearance-none pr-8 relative"
                        style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27%231e3a8a%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z%27 clip-rule=%27evenodd%27 /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', backgroundSize: '16px' }}
                      >
                        {months.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>

                      <select
                        value={date.getFullYear()}
                        onChange={({ target: { value } }) => changeYear(parseInt(value))}
                        className="bg-white border border-[#d1e2f0] rounded-lg px-3 py-1.5 font-bold text-[#1e3a8a] outline-none cursor-pointer hover:border-main transition-colors appearance-none pr-8 relative"
                        style={{ backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27%231e3a8a%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z%27 clip-rule=%27evenodd%27 /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center', backgroundSize: '16px' }}
                      >
                        {years.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={increaseMonth}
                      disabled={nextMonthButtonDisabled}
                      type="button"
                      className="p-1 hover:bg-gray-100 rounded-full transition-colors text-main"
                    >
                      <HiChevronRight className="text-3xl" />
                    </button>
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </div>

      <hr className="border-border1/50" />

      {/* Tickets Selection */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-foreground1">Select tickets</h3>
        <div className="space-y-3">
          {(offer.pricingTiers || []).map((tier) => {
            const currentQty = tickets[tier.id] || 0;
            
            // Calculate max for disabling plus button
            const rangeMatch = tier.label.match(/(\d+)\s*-\s*(\d+)/);
            let max = 999;
            if (rangeMatch) {
              max = parseInt(rangeMatch[2]);
            } else {
              const upToMatch = tier.label.match(/up to\s*(\d+)/i);
              if (upToMatch) {
                max = parseInt(upToMatch[1]);
              } else {
                const singleMatch = tier.label.match(/(\d+)/);
                if (singleMatch) {
                  max = parseInt(singleMatch[1]);
                }
              }
            }

            return (
              <div key={tier.id} className="flex items-center justify-between gap-4 py-1">
                <div className="flex-1">
                  <p className="font-bold text-sm text-foreground1">{tier.label}</p>
                  <p className="text-main font-bold text-xs">
                    {(!tier.price || Number(tier.price) === 0 || isNaN(Number(tier.price))) ? "Free" : `USD ${tier.price}`}
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-background2 rounded-lg border border-border1 p-1">
                  <button
                    onClick={() => handleTicketChange(tier, -1)}
                    disabled={!currentQty}
                    className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-foreground1 disabled:opacity-50 hover:bg-background2 transition-colors border border-border1 shadow-sm"
                  >
                    <HiMinus className="text-xs" />
                  </button>
                  <span className="w-4 text-center font-bold text-sm text-foreground1">
                    {currentQty}
                  </span>
                  <button
                    onClick={() => handleTicketChange(tier, 1)}
                    disabled={currentQty >= max}
                    className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-main hover:bg-background2 transition-colors border border-border1 shadow-sm disabled:opacity-50"
                  >
                    <HiPlus className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>



      {/* Upgrades Selection */}
      {offer?.upgrades?.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-border1">
          <h3 className="text-base font-bold text-foreground1">Meals & Shows</h3>
          <div className="grid grid-cols-1 gap-3">
            {offer.upgrades.map((upgrade) => {
              const qty = selectedUpgrades[upgrade.id] || 0;
              const isSelected = qty > 0;
              return (
                <div
                  key={upgrade.id}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${isSelected
                    ? "bg-main/5 border-main shadow-sm"
                    : "bg-background2 border-border1 hover:border-main/50"
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 flex items-center justify-center text-2xl rounded-xl transition-colors ${isSelected ? "bg-main text-white" : "bg-background1 text-main group-hover:bg-main/10"
                      }`}>
                      {resolveIcon(upgrade.icon)}
                    </div>
                    <div>
                      <p className={`text-sm font-bold transition-colors ${isSelected ? "text-main" : "text-foreground1"
                        }`}>
                        {upgrade.label}
                      </p>
                      <p className="text-xs text-foreground2 font-medium">
                        + {(!upgrade.price || Number(upgrade.price) === 0 || isNaN(Number(upgrade.price))) ? "Free" : `USD ${upgrade.price}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-background2 rounded-lg border border-border1 p-1">
                    <button
                      onClick={() => handleUpgradeQuantityChange(upgrade.id, -1)}
                      disabled={!qty}
                      className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-foreground1 disabled:opacity-50 hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                    >
                      <HiMinus className="text-xs" />
                    </button>
                    <span className="w-4 text-center font-bold text-sm text-foreground1">
                      {qty}
                    </span>
                    <button
                      onClick={() => handleUpgradeQuantityChange(upgrade.id, 1)}
                      className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-main hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                    >
                      <HiPlus className="text-xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Extras Selection */}
      {offer?.extras?.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-border1">
          <h3 className="text-base font-bold text-foreground1">Enhance your experience</h3>
          <div className="grid grid-cols-1 gap-3">
            {offer.extras.map((extra) => {
              const qty = selectedExtras[extra.id] || 0;
              const isSelected = qty > 0;
              return (
                <div
                  key={extra.id}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${isSelected
                    ? "bg-main/5 border-main shadow-sm"
                    : "bg-background2 border-border1 hover:border-main/50"
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 flex items-center justify-center text-2xl rounded-xl transition-colors ${isSelected ? "bg-main text-white" : "bg-background1 text-main group-hover:bg-main/10"
                      }`}>
                      {resolveIcon(extra.icon)}
                    </div>
                    <div>
                      <p className={`text-sm font-bold transition-colors ${isSelected ? "text-main" : "text-foreground1"
                        }`}>
                        {extra.label}
                      </p>
                      <p className="text-xs text-foreground2 font-medium">
                        + {(!extra.price || Number(extra.price) === 0 || isNaN(Number(extra.price))) ? "Free" : `USD ${extra.price}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-background2 rounded-lg border border-border1 p-1">
                    <button
                      onClick={() => handleExtraQuantityChange(extra.id, -1)}
                      disabled={!qty}
                      className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-foreground1 disabled:opacity-50 hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                    >
                      <HiMinus className="text-xs" />
                    </button>
                    <span className="w-4 text-center font-bold text-sm text-foreground1">
                      {qty}
                    </span>
                    <button
                      onClick={() => handleExtraQuantityChange(extra.id, 1)}
                      className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-main hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                    >
                      <HiPlus className="text-xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Wait Time Selection */}
      {offer?.allowWaitTime && (
        <div className="space-y-4 pt-4 border-t border-border1">
          <h3 className="text-base font-bold text-foreground1">Wait time</h3>
          <div className="grid grid-cols-1 gap-3">
            <div className={`flex items-center justify-between p-3 rounded-2xl border transition-all group ${waitHours > 0
              ? "bg-main/5 border-main shadow-sm"
              : "bg-background2 border-border1 hover:border-main/50"
              }`}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 flex items-center justify-center text-2xl rounded-xl transition-colors ${waitHours > 0 ? "bg-main text-white" : "bg-background1 text-main group-hover:bg-main/10"
                  }`}>
                  <HiOutlineClock />
                </div>
                <div>
                  <p className={`text-sm font-bold transition-colors ${waitHours > 0 ? "text-main" : "text-foreground1"}`}>
                    By hour
                  </p>
                  <p className="text-xs text-foreground2 font-medium">
                    + USD {offer.pricePerHour} / hr
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-background2 rounded-lg border border-border1 p-1">
                <button
                  onClick={() => setWaitHours(prev => Math.max(0, prev - 1))}
                  disabled={!waitHours}
                  className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-foreground1 disabled:opacity-50 hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                >
                  <HiMinus className="text-xs" />
                </button>
                <span className="w-4 text-center font-bold text-sm text-foreground1">
                  {waitHours}
                </span>
                <button
                  onClick={() => setWaitHours(prev => prev + 1)}
                  className="w-7 h-7 flex items-center justify-center rounded bg-background1 text-main hover:bg-background2 transition-colors border border-border1 shadow-sm cursor-pointer"
                >
                  <HiPlus className="text-xs" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="pt-4 border-t border-border1 mt-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-foreground2 font-bold text-sm">Total:</span>
          <span className="text-lg font-black text-foreground1">
            USD {totalPrice}
          </span>
        </div>
        <button
          onClick={handleCheckout}
          disabled={!selectedDate || dateError || totalTickets === 0 || !pickupLocation || !pickupTime}
          className="w-full py-3.5 bg-main text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-main/90 transition-all shadow-lg shadow-main/20 active:scale-95 text-sm uppercase tracking-wider"
        >
          Check availability
        </button>
      </div>
    </div>
  );
};

export default BookingFormContent;
