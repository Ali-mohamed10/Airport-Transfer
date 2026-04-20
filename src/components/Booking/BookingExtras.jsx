import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  VscChevronDown,
  VscAdd,
  VscDash,
  VscCheck,
  VscClose,
} from "react-icons/vsc";
import {
  MdOutlineWheelchairPickup,
  MdOutlineDirectionsBike,
} from "react-icons/md";
import {
  PiDog,
  PiBaby,
  PiBabyCarriage,
  PiSeat,
  PiSuitcase,
  PiPawPrint,
} from "react-icons/pi";
import { GiSkiBoot } from "react-icons/gi";
import { HiOutlineBriefcase } from "react-icons/hi";
import { resolveIcon } from "../../utils/iconResolver";



const getExtraIcon = (name, categoryId, customIcon) => {
  // 1. Priority: Custom icon from Admin (if it's a string name)
  if (customIcon && typeof customIcon === "string") {
    return resolveIcon(customIcon);
  }

  const lowerName = name?.toLowerCase();
  
  // 2. Specific item icons (only if name is provided)
  if (lowerName) {
    if (lowerName.includes("ski")) return <GiSkiBoot />;
    if (lowerName.includes("bicycle") || lowerName.includes("bike")) return <MdOutlineDirectionsBike />;
    if (lowerName.includes("baby")) return <PiBabyCarriage />;
    if (lowerName.includes("booster")) return <PiBaby />;
    if (lowerName.includes("child")) return <PiSeat />;
    if (lowerName.includes("dog")) return <PiDog />;
    if (lowerName.includes("box") || lowerName.includes("transport")) return <PiPawPrint />;
  }

  // 3. Category level default icons
  const categoryIcons = {
    luggages: <HiOutlineBriefcase />,
    childSeats: <PiSeat />,
    pets: <PiDog />,
    wheelchair: <MdOutlineWheelchairPickup />
  };

  return categoryIcons[categoryId] || <PiSuitcase />;
};

const BookingExtras = ({
  extrasConfig,
  extras,
  onUpdate,
  isExpanded = false,
  onToggle,
  variant = "list", // "list" or "grid"
}) => {
  const [activeCategory, setActiveCategory] = useState(null);

  if (!extrasConfig) return null;

  // Filter valid categories from config
  const availableCategories = Object.entries(extrasConfig)
    .filter(([key, val]) => key !== "updatedAt" && typeof val === "object")
    .map(([id, config]) => ({
      id,
      label: config.title || id,
      icon: getExtraIcon(null, id, config.icon),
      config
    }));

  const updateExtraCount = (category, itemId, delta) => {
    const val = extras[category];
    if (itemId) {
      const currentCount = (typeof val === "object" ? val?.[itemId] : 0) || 0;
      onUpdate(category, itemId, Math.max(0, currentCount + delta));
    } else {
      const currentCount = (typeof val === "number" ? val : 0) || 0;
      onUpdate(category, null, Math.max(0, currentCount + delta));
    }
  };

  const isCategorySelected = (catId) => {
    const catData = extras[catId];
    if (typeof catData === "number") return catData > 0;
    if (typeof catData === "object" && catData !== null) {
      return Object.values(catData).some(
        (count) => typeof count === "number" && count > 0,
      );
    }
    return false;
  };

  const getCategoryStatus = (catId) => {
    const isChargeable = extrasConfig[catId]?.chargeable;
    return isChargeable ? "chargeable" : "free";
  };

  if (variant === "grid") {
    return (
      <div className="w-full">
        <h4 className="text-xl font-bold text-foreground1 mb-6">
          Equipment and extras
        </h4>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {availableCategories.map((cat) => (
            <motion.button
              key={cat.id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`relative flex-1 min-w-[140px] flex flex-col items-center justify-center py-3 px-2 border-2 rounded-3xl transition-all
                ${
                  isCategorySelected(cat.id)
                    ? "border-main bg-main/5 shadow-lg shadow-main/5"
                    : "border-border1 bg-background1 shadow-md hover:border-main/40"
                }`}
            >
              {/* Checkbox indicator & Label */}
              <div className="flex items-center gap-2 mb-1">
                <div
                  className={`w-4 h-4 border-2 rounded-md flex items-center justify-center transition-colors
                  ${
                    isCategorySelected(cat.id)
                      ? "border-main bg-main text-white"
                      : "border-foreground2/30"
                  }`}
                >
                  {isCategorySelected(cat.id) && (
                    <VscCheck className="text-[10px] font-bold" />
                  )}
                </div>
                <span className="text-sm font-bold text-foreground1 capitalize">
                  {cat.label}
                </span>
              </div>

              {/* Price Status */}
              <span className="text-[10px] font-bold text-foreground2 uppercase tracking-tighter mb-2 opacity-60">
                {getCategoryStatus(cat.id)}
              </span>

              {/* Icon */}
              <div
                className={`text-3xl transition-colors ${
                  isCategorySelected(cat.id)
                    ? "text-main"
                    : "text-foreground2/20"
                }`}
              >
                {cat.icon}
              </div>
            </motion.button>
          ))}
        </div>

        <AnimatePresence>
          {activeCategory && (
            <ExtrasPopup
              category={availableCategories.find((c) => c.id === activeCategory)}
              config={extrasConfig[activeCategory]}
              values={extras[activeCategory]}
              onUpdate={(itemId, value) =>
                onUpdate(activeCategory, itemId, value)
              }
              onClose={() => setActiveCategory(null)}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // --- List Variant (used in VehicleCard) ---
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onToggle?.(!isExpanded);
        }}
        className={`w-full flex items-center justify-between group cursor-pointer ${isExpanded ? "mb-4" : "mb-0"}`}
      >
        <h4 className="text-sm font-bold text-foreground2 uppercase tracking-widest border-b border-border1 pb-2 flex-1 text-left group-hover:text-main transition-colors">
          Equipment & Extras (Optional)
        </h4>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          className="pb-2 border-b border-border1"
        >
          <VscChevronDown className="text-foreground2 group-hover:text-main transition-colors text-xl" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden space-y-4 pt-2"
          >
            {availableCategories.map((cat) => {
              const { id: catId, config } = cat;

              if (config.items) {
                return Object.entries(config.items).map(
                  ([itemId, item]) =>
                    item.active && (
                      <ExtraItemRow
                        key={`${catId}_${itemId}`}
                        label={item.name}
                        description={item.description}
                        icon={getExtraIcon(item.name, catId, item.icon)}
                        price={
                          config.chargeable && !item.isFree
                            ? item.pricePerItem
                            : 0
                        }
                        count={extras[catId]?.[itemId] || 0}
                        onUpdate={(delta) =>
                          updateExtraCount(catId, itemId, delta)
                        }
                      />
                    ),
                );
              }

              // Fallback for categories without sub-items (like Wheelchair)
              return (
                <ExtraItemRow
                  key={catId}
                  label={cat.label}
                  icon={cat.icon}
                  price={config.chargeable ? config.pricePerItem : 0}
                  count={typeof extras[catId] === "number" ? extras[catId] : 0}
                  onUpdate={(delta) => updateExtraCount(catId, null, delta)}
                />
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ExtrasPopup = ({ category, config, values, onUpdate, onClose }) => {
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />

      {/* Modal Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-lg bg-background1 rounded-[2.5rem] border border-border1 shadow-2xl overflow-hidden"
      >
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="text-xl text-main bg-main/10 p-3 rounded-2xl">
                {category.icon}
              </div>
              <div>
                <h4 className="text-xl font-black text-foreground1">
                  {category.label}
                </h4>
                <p className="text-xs text-foreground2 font-medium">
                  {config.chargeable ? "Paid equipment" : "Free service"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-background2 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all cursor-pointer shadow-inner"
            >
              <VscClose size={24} />
            </button>
          </div>

          <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-2 custom-scrollbar">
            {config.items ? (
              // Case: items list (Luggages, Child Seats)
              Object.entries(config.items).map(
                ([id, item]) =>
                  item.active && (
                    <ExtraItemRow
                      key={id}
                      label={item.name}
                      description={item.description}
                      icon={getExtraIcon(item.name, category.id, item.icon)}
                      price={
                        config.chargeable && !item.isFree
                          ? item.pricePerItem
                          : 0
                      }
                      count={values?.[id] || 0}
                      onUpdate={(delta) =>
                        onUpdate(id, Math.max(0, (values?.[id] || 0) + delta))
                      }
                    />
                  ),
              )
            ) : (
              // Case: direct counts (Pets, Wheelchair)
              <ExtraItemRow
                label={category.label}
                icon={category.icon}
                price={config.chargeable ? config.pricePerItem : 0}
                count={typeof values === "number" ? values : 0}
                onUpdate={(delta) => {
                  const currentVal = typeof values === "number" ? values : 0;
                  onUpdate(null, Math.max(0, currentVal + delta));
                }}
              />
            )}
          </div>

          <div className="mt-8">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="w-full bg-foreground1 text-background1 font-bold py-4 rounded-2xl hover:bg-main transition-colors shadow-xl shadow-foreground1/10 text-base"
            >
              Done
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ExtraItemRow = ({ label, description, icon, price, count, onUpdate }) => (
  <div className="flex flex-col md:flex-row gap-4 items-center justify-between text-sm bg-background2/40 p-5 rounded-4xl border border-border1/50 transition-colors hover:bg-background2/60">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-background1 shadow-sm text-main flex items-center justify-center text-3xl">
        {icon || <VscAdd className="opacity-10" />}
      </div>
      <div className="flex flex-col">
        <span className="font-bold text-foreground1 leading-tight text-base">
          {label}
        </span>
        {description && (
          <span className="text-xs text-foreground2 mb-1">{description}</span>
        )}
        <span className="text-[11px] text-green-600 font-bold italic leading-tight bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full w-fit">
          {price > 0 ? `+ $${price} / item` : "FREE"}
        </span>
      </div>
    </div>
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onUpdate(-1);
        }}
        className="w-10 h-10 rounded-full bg-background1 border border-border1 flex items-center justify-center hover:border-main hover:text-main transition-all cursor-pointer shadow-sm disabled:opacity-20 disabled:cursor-not-allowed"
        disabled={count === 0}
      >
        <VscDash size={20} />
      </button>
      <span
        className={`font-black text-lg w-6 text-center transition-colors ${
          count > 0 ? "text-main" : "text-foreground2/40"
        }`}
      >
        {count}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onUpdate(1);
        }}
        className="w-10 h-10 rounded-full bg-main text-white flex items-center justify-center hover:bg-main/90 transition-all cursor-pointer shadow-lg shadow-main/20"
      >
        <VscAdd size={20} />
      </button>
    </div>
  </div>
);

export default BookingExtras;
