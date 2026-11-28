/**
 * Scroll to element with offset for sticky navbar
 * @param {HTMLElement} el - The element to scroll to
 * @param {number} offset - The offset value (default -80)
 */
export const scrollWithOffset = (el) => {
  const isMobileOrTablet = window.innerWidth <= 1224;
  const offset = isMobileOrTablet ? -50 : -30;
  const yCoordinate = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: yCoordinate + offset, behavior: "smooth" });
};
