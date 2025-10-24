/**
 * Priority levels based on the Eisenhower Matrix.
 * Frozen object to prevent modification (enum-like behavior).
 */
export const Priority = Object.freeze({
    URGENT_IMPORTANT: 'urgent-important',
    NOT_URGENT_IMPORTANT: 'not-urgent-important',
    URGENT_NOT_IMPORTANT: 'urgent-not-important',
    NOT_URGENT_NOT_IMPORTANT: 'not-urgent-not-important'
});

/**
 * Check if a value is a valid priority.
 * @param {any} value - The value to check
 * @returns {boolean} True if value is a valid priority or null
 */
export function isValidPriority(value) {
    return value === null || Object.values(Priority).includes(value);
}