import React, { useState } from "react";
import { FaStar, FaStarHalfStroke, FaRegStar } from "react-icons/fa6";

/**
 * StarRatingSelector Component
 * 
 * Supports decimal ratings (e.g., 4.5) with half-star display.
 * Includes a numeric input for precise rating entry in edit mode.
 *
 * @param {number} value - The current rating value (0-5).
 * @param {function} onChange - Callback when a rating is updated.
 * @param {boolean} readOnly - If true, the component is for display only.
 * @param {string} size - Size of the stars (e.g., 'text-xl', 'text-2xl').
 */
const StarRatingSelector = ({
  value = 0,
  onChange,
  readOnly = false,
  size = "text-2xl",
}) => {
  const [hover, setHover] = useState(0);

  const stars = [1, 2, 3, 4, 5];

  const renderStar = (starValue, isInteractive = false) => {
    const displayValue = isInteractive && hover > 0 ? hover : value;
    
    if (displayValue >= starValue) {
      return <FaStar className="text-yellow-400" />;
    } else if (displayValue >= starValue - 0.5) {
      return <FaStarHalfStroke className="text-yellow-400" />;
    } else {
      return <FaRegStar className="text-gray-300 dark:text-gray-600" />;
    }
  };

  if (readOnly) {
    if (value === 0) return null;
    return (
      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-0.5"
          aria-label={`Rating: ${value} out of 5 stars`}
        >
          {stars.map((star) => (
            <span key={star} className={size}>
              {renderStar(star)}
            </span>
          ))}
        </div>
        <span className="text-[11px] font-black text-foreground1 opacity-90 tracking-tighter bg-background2 px-1.5 py-0.5 rounded-md border border-border1">
          {value.toFixed(1)}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div 
        className="flex items-center gap-1" 
        onMouseLeave={() => setHover(0)}
      >
        {stars.map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange && onChange(star)}
            onMouseEnter={() => setHover(star)}
            className={`cursor-pointer transition-all duration-200 hover:scale-125 active:scale-90 ${size}`}
            aria-label={`Rate ${star} stars`}
          >
            {renderStar(star, true)}
          </button>
        ))}
      </div>

      {/* Manual Input for precise rating */}
      <div className="flex items-center gap-2 border-l border-border1 pl-3 ml-1">
        <input
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={value}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (!isNaN(val) && val >= 0 && val <= 5) {
              onChange && onChange(val);
            }
          }}
          className="w-16 px-2 py-1 bg-background1 border border-border1 rounded-lg text-sm font-bold text-main focus:outline-none focus:ring-1 focus:ring-main"
        />
        <span className="text-[10px] font-black text-foreground2 uppercase tracking-tighter">
          / 5
        </span>
      </div>
    </div>
  );
};

export default StarRatingSelector;
