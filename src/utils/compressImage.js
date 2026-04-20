import imageCompression from "browser-image-compression";

/**
 * Validates and compresses an image file before upload.
 * @param {File} file - The original image file
 * @param {Object} customOptions - Optional custom compression settings
 * @returns {Promise<File>} - The compressed image file
 */
export const compressImage = async (file, customOptions = {}) => {
  // 1. FILE TYPE VALIDATION
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Unsupported file type. Please upload JPEG, PNG, or WebP.");
  }

  // 2. FILE SIZE PROTECTION (reject > 10MB)
  const maxSizeInBytes = 10 * 1024 * 1024; // 10 MB
  if (file.size > maxSizeInBytes) {
    throw new Error(
      "File too large. Maximum allowed size is 10 MB before compression."
    );
  }

  // 3. COMPRESS
  const options = {
    maxSizeMB: customOptions.maxSizeMB || 0.15, // Default to 150KB (safer for Firestore Base64)
    maxWidthOrHeight: customOptions.maxWidthOrHeight || 1000, // Reduced resolution to save space
    useWebWorker: true,
    fileType: "image/webp", // Preserve transparency and better compression
    ...customOptions,
  };

  try {
    const compressedFile = await imageCompression(file, options);
    
    // Fallback: If for some reason the compressed file is missing, fail safely
    if (!compressedFile) {
      throw new Error("Compression failed. Please try again.");
    }

    return compressedFile;
  } catch (error) {
    console.error("Image compression error:", error);
    throw new Error("Compression failed. Please try again or use a different image.");
  }
};

/**
 * Helper function to convert a file (like a compressed image) to Base64
 * @param {File} file - The file to convert
 * @returns {Promise<string>} - A promise that resolves with the Base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(new Error("Failed to read file for Base64 conversion."));
  });
};

/**
 * Combined helper to validate, compress, and convert to base64 in one step.
 * @param {File} file - The original image file
 * @param {Object} options - Optional compression options
 * @returns {Promise<string>} - The base64 string
 */
export const compressAndConvertToBase64 = async (file, options = {}) => {
  const compressed = await compressImage(file, options);
  return await fileToBase64(compressed);
};
