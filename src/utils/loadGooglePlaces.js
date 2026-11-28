/**
 * Utility to load Google Maps JavaScript API with Places library.
 * Ensures the script is only loaded once globally.
 */

let isLoading = false;
let isLoaded = false;
let loadPromise = null;

export const loadGooglePlaces = () => {
  // If already loaded, return a resolved promise
  if (isLoaded) return Promise.resolve(window.google);

  // If currently loading, return the existing promise
  if (isLoading) return loadPromise;

  isLoading = true;

  loadPromise = new Promise((resolve, reject) => {
    const apiKey =
      import.meta.env.VITE_GOOGLE_MAPS_KEY ||
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      isLoading = false;
      reject(new Error("Google Maps API Key is missing in .env"));
      return;
    }

    // Check if script already exists in document
    const scriptId = "google-maps-places-script";
    if (document.getElementById(scriptId)) {
      isLoaded = true;
      isLoading = false;
      resolve(window.google);
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=en`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      isLoaded = true;
      isLoading = false;
      resolve(window.google);
    };

    script.onerror = () => {
      isLoading = false;
      reject(new Error("Failed to load Google Maps script"));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
};
