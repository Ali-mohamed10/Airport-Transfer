/**
 * Firestore Cache Utility
 * Caches Firestore data in sessionStorage for instant first-paint on repeat visits.
 * Data is re-validated in the background by real-time listeners.
 */
const CACHE_KEY_PREFIX = 'eat_cache_';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Retrieve cached data from sessionStorage.
 * Returns null if expired or missing.
 */
export const getCached = (key) => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY_PREFIX + key);
    if (!raw) return null;

    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY_PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
};

/**
 * Store data in sessionStorage with a timestamp.
 */
export const setCached = (key, data) => {
  try {
    sessionStorage.setItem(
      CACHE_KEY_PREFIX + key,
      JSON.stringify({ data, ts: Date.now() })
    );
  } catch {
    // sessionStorage full or unavailable — silently ignore
  }
};
