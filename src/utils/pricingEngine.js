import { db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import { GOVERNORATE_MAP } from "./governorates";

// ─── In-memory cache ──────────────────────────────────────────────
const geocodeCache = {};        // lat,lng → normalized governorate key
const pricingConfigCache = {};  // vehicleId → pricing doc data

/**
 * Detects governorate using Google Geocoding API (reverse geocoding).
 * Uses lat/lng from the pickup location for accurate detection.
 *
 * Falls back to address-string matching if the API fails.
 *
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {string} addressFallback - Address string for fallback matching
 * @returns {Promise<string>} Normalized governorate key (e.g. "cairo")
 */
export const detectGovernorate = async (lat, lng, addressFallback = "") => {
  // 1. Check cache first
  const cacheKey = `${lat},${lng}`;
  if (geocodeCache[cacheKey]) {
    return geocodeCache[cacheKey];
  }

  // 2. Try Google Geocoding API
  if (lat && lng) {
    try {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}&language=en`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.status === "OK" && data.results?.length > 0) {
        // Search through all results for administrative_area_level_1
        for (const result of data.results) {
          const adminArea = result.address_components?.find((comp) =>
            comp.types.includes("administrative_area_level_1")
          );
          if (adminArea) {
            const rawName = adminArea.long_name.toLowerCase().trim();
            const normalized = GOVERNORATE_MAP[rawName] || null;

            if (normalized) {
              geocodeCache[cacheKey] = normalized;
              console.log(`[PricingEngine] Governorate detected via API: "${adminArea.long_name}" → "${normalized}"`);
              return normalized;
            }

            // Try short_name too
            const shortName = adminArea.short_name.toLowerCase().trim();
            const normalizedShort = GOVERNORATE_MAP[shortName] || null;
            if (normalizedShort) {
              geocodeCache[cacheKey] = normalizedShort;
              console.log(`[PricingEngine] Governorate detected via API (short): "${adminArea.short_name}" → "${normalizedShort}"`);
              return normalizedShort;
            }

            // Last resort: remove " governorate" suffix and try direct match
            const cleaned = rawName.replace(/\s*governorate\s*/i, "").trim();
            const cleanedMatch = GOVERNORATE_MAP[cleaned] || null;
            if (cleanedMatch) {
              geocodeCache[cacheKey] = cleanedMatch;
              console.log(`[PricingEngine] Governorate detected via cleaned: "${cleaned}" → "${cleanedMatch}"`);
              return cleanedMatch;
            }

            console.warn(`[PricingEngine] API returned admin area "${adminArea.long_name}" but no mapping found.`);
          }
        }
      }
    } catch (err) {
      console.warn("[PricingEngine] Geocoding API failed, using fallback:", err.message);
    }
  }

  // 3. Fallback: address string matching
  if (addressFallback) {
    const lower = addressFallback.toLowerCase();
    for (const [key, value] of Object.entries(GOVERNORATE_MAP)) {
      if (lower.includes(key)) {
        geocodeCache[cacheKey] = value;
        console.log(`[PricingEngine] Governorate detected via address fallback: "${key}" → "${value}"`);
        return value;
      }
    }
  }

  console.warn("[PricingEngine] Could not detect governorate. Using default pricing.");
  return "";
};

/**
 * Fetches and caches pricing config for a vehicle from Firestore.
 * @param {string} vehicleId
 * @returns {Promise<object|null>}
 */
const getPricingConfig = async (vehicleId) => {
  if (pricingConfigCache[vehicleId]) {
    return pricingConfigCache[vehicleId];
  }

  try {
    const pricingRef = doc(db, "pricingConfigs", vehicleId);
    const pricingSnap = await getDoc(pricingRef);

    if (pricingSnap.exists()) {
      const data = pricingSnap.data();
      pricingConfigCache[vehicleId] = data;
      return data;
    }
  } catch (err) {
    console.error("[PricingEngine] Error fetching pricing config:", err);
  }

  return null;
};

/**
 * Calculates trip price based on distance, vehicle, and governorate tiers.
 *
 * @param {string} vehicleId - Firestore document ID of the vehicle
 * @param {number} distance - Trip distance in KM
 * @param {string} governorate - Normalized governorate key (e.g. "cairo")
 * @param {object} defaultVehicleData - Fallback vehicle data with base pricePerKm
 * @returns {Promise<{totalPrice: number, pricePerKm: number, governorate: string, isTiersApplied: boolean}>}
 */
export const calculateTripPrice = async (vehicleId, distance, governorate, defaultVehicleData) => {
  try {
    if (!vehicleId) {
      return {
        totalPrice: 0,
        pricePerKm: 0,
        governorate: governorate || "",
        isTiersApplied: false,
      };
    }

    const config = await getPricingConfig(vehicleId);
    let pricePerKm = 0; // Legacy fallback removed as per user request
    const govKey = governorate?.toLowerCase() || "";
    let tiersApplied = false;
    let isAvailable = true;

    if (config) {
      const govConfig = config.governorates?.[govKey];
      const govTiers = govConfig?.tiers || [];
      isAvailable = govConfig?.isAvailable !== false;

      if (govTiers.length > 0) {
        // Sort tiers by min ascending for reliable matching
        const sorted = [...govTiers].sort((a, b) => a.min - b.min);

        // Find exact matching tier (use <= for max to avoid gaps between tiers)
        const matchingTier = sorted.find(
          (tier) => distance >= tier.min && (tier.max === null || distance <= tier.max)
        );

        if (matchingTier) {
          pricePerKm = matchingTier.pricePerKm;
          tiersApplied = true;
        } else if (distance < sorted[0].min) {
          // Distance is below all defined tiers → user wants to use Minimum Trip Price
          pricePerKm = 0;
          tiersApplied = true;
          console.log(`[PricingEngine] Distance ${distance}km is below first tier min (${sorted[0].min}km). Using Minimum Trip Price: $${defaultVehicleData?.minTripPrice || 0}`);
        } else {
          // Distance exceeds all defined tiers → use last (highest) tier
          const lastTier = sorted[sorted.length - 1];
          if (lastTier) {
            pricePerKm = lastTier.pricePerKm;
            tiersApplied = true;
            console.log(`[PricingEngine] Distance ${distance}km exceeds all tiers. Using last tier rate: $${pricePerKm}/km`);
          }
        }
      } else {
        console.warn(`[PricingEngine] No tiers found for governorate "${govKey}" on vehicle "${vehicleId}". Using default pricePerKm: $${pricePerKm}/km`);
      }
    } else {
      console.warn(`[PricingEngine] No pricing config found for vehicle "${vehicleId}". Using default pricePerKm: $${pricePerKm}/km`);
    }

    let totalPrice = distance * pricePerKm;

    // Apply minimum trip price if defined
    if (defaultVehicleData?.minTripPrice && totalPrice < defaultVehicleData.minTripPrice) {
      totalPrice = defaultVehicleData.minTripPrice;
    }

    return {
      totalPrice: Math.round(totalPrice),
      pricePerKm,
      governorate: govKey,
      isTiersApplied: tiersApplied,
      isAvailable,
    };
  } catch (error) {
    console.error("[PricingEngine] Calculation error:", error);
    // On error, fallback directly to minTripPrice
    return {
      totalPrice: defaultVehicleData?.minTripPrice || 0,
      pricePerKm: 0,
      governorate: governorate || "",
      isTiersApplied: false,
      isAvailable: true,
    };
  }
};

/**
 * Clears all cached data. Useful when admin updates pricing.
 */
export const clearPricingCache = () => {
  Object.keys(pricingConfigCache).forEach((key) => delete pricingConfigCache[key]);
  Object.keys(geocodeCache).forEach((key) => delete geocodeCache[key]);
};
