import React, { useState } from "react";
import { motion } from "framer-motion";
import { HiStar, HiOutlineStar } from "react-icons/hi";

/**
 * StarRatingSelector Component
 *
 * @param {number} value - The current rating value (1-5).
 * @param {function} onChange - Callback when a rating is selected.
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

  if (readOnly) {
    if (value === 0) return null;
    return (
      <div
        className="flex items-center gap-0.5"
        aria-label={`Rating: ${value} out of 5 stars`}
      >
        {stars.map((star) => (
          <span
            key={star}
            className={`${size} ${star <= value ? "text-yellow-400" : "text-gray-300"}`}
          >
            {star <= value ? <HiStar /> : <HiOutlineStar />}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {stars.map((star) => (
        <motion.button
          key={star}
          type="button"
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange && onChange(star)}
          onMouseEnter={() => setHover(star)}
          className={`cursor-pointer transition-colors duration-200 ${size} ${
            star <= (hover || value) ? "text-yellow-400" : "text-gray-300"
          }`}
          aria-label={`Rate ${star} stars`}
        >
          {star <= (hover || value) ? <HiStar /> : <HiOutlineStar />}
        </motion.button>
      ))}
      {value > 0 && !hover && (
        <span className="ml-2 text-xs font-bold text-foreground2 uppercase tracking-tighter">
          {value} / 5
        </span>
      )}
    </div>
  );
};

export default StarRatingSelector;
