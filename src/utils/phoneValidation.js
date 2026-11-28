/**
 * Validates a phone number based on country data from react-phone-input-2
 * @param {string} phone - Phone number (can contain formatting or +)
 * @param {object} country - Country data object from react-phone-input-2
 * @returns {boolean} - True if valid, false otherwise
 */
export const validatePhoneLength = (phone, country) => {
  if (!phone) return false;
  const cleanDigits = phone.replace(/\D/g, "");
  
  if (cleanDigits.length < 8) return false;
  
  if (country && country.format) {
    const expectedDots = (country.format.match(/\./g) || []).length;
    if (expectedDots > 0) {
      const dialCode = country.dialCode;
      
      // List of countries that have strict exact lengths
      const strictCountries = {
        "20": 12,  // Egypt
        "966": 12, // Saudi Arabia
        "971": 12, // UAE
        "974": 11, // Qatar
        "965": 11, // Kuwait
        "973": 11, // Bahrain
        "968": 11, // Oman
        "1": 11,   // USA / Canada
        "962": 12, // Jordan
        "961": 11, // Lebanon
        "44": 12,  // UK
        "33": 12,  // France
        "34": 11,  // Spain
        "31": 11,  // Netherlands
        "32": 11,  // Belgium
        "41": 11,  // Switzerland
        "48": 11,  // Poland
        "90": 12,  // Turkey
        "7": 11,   // Russia
      };
      
      if (strictCountries[dialCode] !== undefined) {
        return cleanDigits.length === strictCountries[dialCode];
      }
      
      // For other countries: the digits length should be between (expectedDots - 2) and expectedDots,
      // and within standard E.164 limits (8 to 15 digits).
      const minLength = Math.max(8, expectedDots - 2);
      const maxLength = Math.min(15, expectedDots);
      return cleanDigits.length >= minLength && cleanDigits.length <= maxLength;
    }
  }
  
  // Default fallback for any other case (E.164 standard)
  return cleanDigits.length >= 8 && cleanDigits.length <= 15;
};
