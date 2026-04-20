/**
 * Converts a file object to a Base64 string
 * @param {File} file - The file to convert
 * @returns {Promise<string>} - A promise that resolves with the Base64 string
 */
export const convertToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};
