import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { BOOKING_STORAGE_KEY } from "../utils/sessionUtils";

const EXPIRATION_TIME = 2 * 60 * 60 * 1000; // 2 hours in ms

/**
 * Intelligent Auto-Save & Restore Hook
 * @param {Object} formState - The current state of all form fields.
 * @param {Function} onRestore - Callback to populate the form states if valid data is found.
 */
export const useAutoSaveBooking = (formState, onRestore) => {
  const { currentUser } = useAuth();
  const isInitialMount = useRef(true);

  // 1. Restore on Page Load
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(BOOKING_STORAGE_KEY);
      if (stored) {
        const { data, savedAt } = JSON.parse(stored);
        const now = Date.now();

        // Check expiration (2 hours)
        if (now - savedAt < EXPIRATION_TIME) {
          onRestore(data);
        } else {
          sessionStorage.removeItem(BOOKING_STORAGE_KEY);
        }
      }
    } catch (err) {
      console.error("Restore failed:", err);
      sessionStorage.removeItem(BOOKING_STORAGE_KEY);
    }
  }, []); // Run once on mount

  // 2. Auto-Save Logic (Debounced)
  useEffect(() => {
    // Skip saving on the very first render to prevent overwriting with initial state
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const timer = setTimeout(() => {
      try {
        const entry = {
          data: formState,
          savedAt: Date.now(),
        };
        sessionStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(entry));
      } catch (err) {
        console.warn("Storage access failed:", err);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [formState]);

  // 3. Clear on Logout ONLY (transition from user to null)
  const prevUserRef = useRef(currentUser);
  useEffect(() => {
    if (prevUserRef.current && !currentUser) {
      try {
        sessionStorage.removeItem(BOOKING_STORAGE_KEY);
      } catch {
        // Silently ignore
      }
    }
    prevUserRef.current = currentUser;
  }, [currentUser]);

  const clearStorage = () => {
    try {
      sessionStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch (err) {
      console.error("Clear storage failed:", err);
    }
  };

  return { clearStorage };
};
