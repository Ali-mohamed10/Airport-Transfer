/**
 * Utility to manage trip booking session storage
 */

export const BOOKING_STORAGE_KEY = "trip_booking_form_data";

/**
 * Clears the trip booking form data from session storage
 */
export const clearBookingSession = () => {
  try {
    sessionStorage.removeItem(BOOKING_STORAGE_KEY);
  } catch (err) {
    console.error("Failed to clear booking session:", err);
  }
};
