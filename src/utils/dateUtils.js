/**
 * Safely parses any date value (Firestore Timestamp, JS Date, ISO string, timestamp number, or {seconds: number})
 * into a valid JavaScript Date object, or null if invalid/missing.
 */
export const parseDate = (dateVal) => {
  if (!dateVal) return null;
  if (typeof dateVal.toDate === "function") {
    try {
      return dateVal.toDate();
    } catch {
      return null;
    }
  }
  if (dateVal instanceof Date) {
    return isNaN(dateVal.getTime()) ? null : dateVal;
  }
  if (typeof dateVal === "object" && typeof dateVal.seconds === "number") {
    return new Date(dateVal.seconds * 1000);
  }
  if (typeof dateVal === "number") {
    const d = new Date(dateVal > 1e11 ? dateVal : dateVal * 1000);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof dateVal === "string") {
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

/**
 * Formats a date value as a localized date string (e.g. 1/15/2025)
 */
export const formatDate = (dateVal, fallback = "---", locale = "en-US", options = {}) => {
  const d = parseDate(dateVal);
  if (!d) return fallback;
  return d.toLocaleDateString(locale, options);
};

/**
 * Formats a date value as a localized date & time string (e.g. 1/15/2025, 3:30:00 PM)
 */
export const formatDateTime = (dateVal, fallback = "---", locale = "en-US", options = {}) => {
  const d = parseDate(dateVal);
  if (!d) return fallback;
  return d.toLocaleString(locale, options);
};
