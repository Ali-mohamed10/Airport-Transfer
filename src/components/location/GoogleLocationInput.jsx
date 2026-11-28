import { useState, useEffect, useRef, useCallback } from "react";
import { VscLocation } from "react-icons/vsc";
import { loadGooglePlaces } from "../../utils/loadGooglePlaces";

/**
 * Mapping of Egyptian governorate names to their approximate center coordinates.
 * Used to bias Google Places Autocomplete results toward allowed governorates.
 */
const GOVERNORATE_COORDS = {
  "Cairo": { lat: 30.0444, lng: 31.2357 },
  "Alexandria": { lat: 31.2001, lng: 29.9187 },
  "Giza": { lat: 30.0131, lng: 31.2089 },
  "Dakahlia": { lat: 31.0364, lng: 31.3807 },
  "Red Sea": { lat: 27.1783, lng: 33.7998 },
  "Beheira": { lat: 30.8481, lng: 30.3436 },
  "Fayoum": { lat: 29.3084, lng: 30.8428 },
  "Gharbiya": { lat: 30.8754, lng: 31.0297 },
  "Ismailia": { lat: 30.5965, lng: 32.2715 },
  "Menofia": { lat: 30.5972, lng: 30.9876 },
  "Minya": { lat: 28.1099, lng: 30.7503 },
  "Qalyubia": { lat: 30.3292, lng: 31.2421 },
  "New Valley": { lat: 25.4390, lng: 30.0497 },
  "Sharqia": { lat: 30.7327, lng: 31.7195 },
  "Suez": { lat: 29.9668, lng: 32.5498 },
  "Aswan": { lat: 24.0889, lng: 32.8998 },
  "Assiut": { lat: 27.1810, lng: 31.1837 },
  "Beni Suef": { lat: 29.0661, lng: 31.0994 },
  "Port Said": { lat: 31.2565, lng: 32.2841 },
  "Damietta": { lat: 31.4175, lng: 31.8144 },
  "South Sinai": { lat: 28.2306, lng: 33.6179 },
  "Kafr El Sheikh": { lat: 31.1138, lng: 30.9388 },
  "Matrouh": { lat: 31.3525, lng: 27.2453 },
  "Luxor": { lat: 25.6872, lng: 32.6396 },
  "Qena": { lat: 26.1551, lng: 32.7160 },
  "North Sinai": { lat: 30.2828, lng: 33.6170 },
  "Sohag": { lat: 26.5591, lng: 31.6948 },
};

/**
 * Compute a LatLngBounds that covers all the specified governorates.
 * Adds ~0.5° padding to each governorate center to cover its area.
 */
const computeBoundsForGovernorates = (google, governorates) => {
  if (!governorates || governorates.length === 0) return null;

  const bounds = new google.maps.LatLngBounds();
  const padding = 0.5; // ~55km padding around each center

  governorates.forEach((gov) => {
    const coords = GOVERNORATE_COORDS[gov];
    if (coords) {
      bounds.extend(new google.maps.LatLng(coords.lat - padding, coords.lng - padding));
      bounds.extend(new google.maps.LatLng(coords.lat + padding, coords.lng + padding));
    }
  });

  return bounds.isEmpty() ? null : bounds;
};

/**
 * GoogleLocationInput Component
 * Uses Google Places Autocomplete for suggestions.
 * Supports biasing results toward specific governorates via allowedGovernorates prop.
 */
const GoogleLocationInput = ({
  label,
  placeholder,
  onSelect,
  required = false,
  value = null,
  allowedGovernorates = [], // Array of governorate names to bias autocomplete
}) => {
  const [inputValue, setInputValue] = useState("");
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    if (value) {
      const labelValue = typeof value === "string" ? value : value.label || value.address || "";
      if (labelValue !== inputValue) {
        setInputValue(labelValue);
      }
    } else if (value === null) {
      setInputValue("");
    }
  }

  const [, setIsApiReady] = useState(false);
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const onSelectRef = useRef(onSelect);

  // Keep onSelect ref current to avoid re-creating autocomplete
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Initialize Google Autocomplete once
  useEffect(() => {
    let isMounted = true;

    loadGooglePlaces()
      .then((google) => {
        if (!isMounted || !inputRef.current) return;

        setIsApiReady(true);

        try {
          // Initialize Google Autocomplete
          autocompleteRef.current = new google.maps.places.Autocomplete(
            inputRef.current,
            {
              componentRestrictions: { country: "eg" },
              fields: ["geometry", "formatted_address", "name", "address_components"],
            },
          );

          // Add listener for place selection
          autocompleteRef.current.addListener("place_changed", () => {
            const place = autocompleteRef.current.getPlace();

            if (!place.geometry || !place.geometry.location) {
              console.warn("Selected place has no geometry information.");
              return;
            }

            // Extract governorate from address_components
            let governorate = "";
            if (place.address_components) {
              const adminArea = place.address_components.find(
                (c) => c.types.includes("administrative_area_level_1")
              );
              if (adminArea) {
                // short_name is typically English, long_name may be Arabic
                governorate = adminArea.short_name || adminArea.long_name || "";
              }
            }

            const locationData = {
              label: place.formatted_address || place.name,
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
              address: place.formatted_address || place.name,
              governorate, // e.g. "Giza Governorate" or "محافظة الجيزة"
            };

            setInputValue(locationData.label);
            if (onSelectRef.current) onSelectRef.current(locationData);
          });
        } catch (initError) {
          console.error("Failed to initialize Google Autocomplete:", initError);
        }
      })
      .catch((err) => {
        console.error("Error loading Google Places:", err);
      });

    return () => {
      isMounted = false;
      if (
        window.google &&
        window.google.maps &&
        window.google.maps.event &&
        autocompleteRef.current
      ) {
        window.google.maps.event.clearInstanceListeners(
          autocompleteRef.current,
        );
      }
    };
  }, []); // Only run once on mount

  // Update autocomplete bounds when allowedGovernorates change
  useEffect(() => {
    if (!autocompleteRef.current || !window.google) return;

    if (allowedGovernorates && allowedGovernorates.length > 0) {
      const bounds = computeBoundsForGovernorates(window.google, allowedGovernorates);
      if (bounds) {
        autocompleteRef.current.setBounds(bounds);
        autocompleteRef.current.setOptions({ strictBounds: true });
      }
    } else {
      // Reset to no bounds (all of Egypt)
      autocompleteRef.current.setBounds(null);
      autocompleteRef.current.setOptions({ strictBounds: false });
    }
  }, [allowedGovernorates]);

  const handleInputChange = useCallback((e) => {
    const val = e.target.value;
    setInputValue(val);

    // If user clears the input, trigger onSelect(null)
    if (val === "") {
      if (onSelectRef.current) onSelectRef.current(null);
    }
  }, []);

  return (
    <div className="flex flex-col gap-2 w-full">
      {label && (
        <label className="text-foreground1 font-bold text-sm px-1 flex items-center gap-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative group">
        <div
          className={`absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl z-20 transition-all duration-300 group-focus-within:text-main ${inputValue ? "scale-100" : "scale-90"}`}
        >
          <Icon />
        </div>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className="w-full bg-background1 border border-border1 text-foreground1 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-main focus:ring-4 focus:ring-main/10 transition-all text-sm placeholder:text-foreground2/50 shadow-sm"
          required={required}
        />

        {/* Focus Glow Effect */}
        <div className="absolute inset-0 rounded-2xl pointer-events-none group-focus-within:ring-2 group-focus-within:ring-main/20 transition-all duration-300"></div>
      </div>
    </div>
  );
};

export default GoogleLocationInput;
