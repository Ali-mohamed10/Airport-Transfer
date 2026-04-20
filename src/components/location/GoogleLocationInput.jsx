import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { VscLocation } from "react-icons/vsc";
import { loadGooglePlaces } from "../../utils/loadGooglePlaces";

/**
 * GoogleLocationInput Component
 * Uses Google Places Autocomplete for suggestions and OpenStreetMap (via RouteMap) for mapping.
 */
const GoogleLocationInput = ({
  label,
  placeholder,
  onSelect,
  required = false,
  icon: Icon = VscLocation,
  value = null, // Added value prop
}) => {
  const [inputValue, setInputValue] = useState("");

  // Sync internal state with external value (for persistence/restoration)
  useEffect(() => {
    if (value) {
      const labelValue = typeof value === "string" ? value : value.label || value.address || "";
      // Only update if it's different to avoid cursor jumps
      if (labelValue !== inputValue) {
        setInputValue(labelValue);
      }
    } else if (value === null) {
      setInputValue("");
    }
  }, [value]);
  const [isApiReady, setIsApiReady] = useState(false);
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    loadGooglePlaces()
      .then((google) => {
        if (!isMounted || !inputRef.current) return;

        setIsApiReady(true);

        // Initialize Google Autocomplete
        autocompleteRef.current = new google.maps.places.Autocomplete(
          inputRef.current,
          {
            componentRestrictions: { country: "eg" },
            fields: ["geometry", "formatted_address", "name"],
          },
        );

        // Add listener for place selection
        autocompleteRef.current.addListener("place_changed", () => {
          const place = autocompleteRef.current.getPlace();

          if (!place.geometry || !place.geometry.location) {
            console.warn("Selected place has no geometry information.");
            return;
          }

          const locationData = {
            label: place.formatted_address || place.name,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            address: place.formatted_address || place.name, // compatibility with existing logic
          };

          setInputValue(locationData.label);
          if (onSelect) onSelect(locationData);
        });
      })
      .catch((err) => {
        console.error("Error loading Google Places:", err);
      });

    return () => {
      isMounted = false;
      // Clean up listeners if necessary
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
  }, [onSelect]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);

    // If user clears the input, trigger onSelect(null)
    if (value === "") {
      if (onSelect) onSelect(null);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      {label && (
        <label className="text-foreground1 font-bold text-sm px-1 flex items-center gap-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative group">
        <motion.div
          initial={false}
          animate={{ scale: inputValue ? 1 : 0.9 }}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-main text-xl z-20 transition-colors group-focus-within:text-main"
        >
          <Icon />
        </motion.div>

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
