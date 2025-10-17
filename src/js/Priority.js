/**
 * Enum-like object representing the four quadrants
 * of the Eisenhower Matrix, categorized by urgency and importance.
 *
 * Each property maps to a kebab-case string value
 * that can also serve as a CSS class name for styling tasks
 * according to their priority.
 */
const Priority = Object.freeze({
  URGENT_IMPORTANT: "urgent-important",
  NOT_URGENT_IMPORTANT: "not-urgent-important",
  URGENT_NOT_IMPORTANT: "urgent-not-important",
  NOT_URGENT_NOT_IMPORTANT: "not-urgent-not-important",

  /**
   * Get an array of all valid priority values.
   * @returns {string[]}
   */
  values() {
    return [
      this.URGENT_IMPORTANT,
      this.NOT_URGENT_IMPORTANT,
      this.URGENT_NOT_IMPORTANT,
      this.NOT_URGENT_NOT_IMPORTANT
    ];
  },

  /**
   * Check if a given value is a valid priority.
   * @param {string|null} value
   * @returns {boolean}
   */
  isValid(value) {
    return this.values().includes(value);
  }
});

export default Priority;
