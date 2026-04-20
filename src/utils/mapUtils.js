/**
 * Formats minutes into a readable string (e.g., "1h 20m" or "45 Min")
 * @param {number} totalMinutes
 * @returns {string}
 */
export const formatDuration = (totalMinutes) => {
  if (!totalMinutes) return "0 Min";
  if (totalMinutes < 60) return `${totalMinutes} Min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
};
