/**
 * utilityHelpers.js
 * 
 * Helper functions for sanitization, ID generation, and basic data formatting.
 * Estimated LoC: ~150
 */

const crypto = require('crypto');

/**
 * Generates a unique ID with a given prefix.
 * @param {string} prefix - The prefix for the ID.
 * @returns {string} - The generated ID.
 */
function generateId(prefix = 'ID') {
    if (!prefix || typeof prefix !== 'string') {
        throw new Error('Prefix must be a non-empty string');
    }
    const randomPart = crypto.randomBytes(4).toString('hex');
    const timestamp = Date.now().toString(36);
    return `${prefix}-${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Formats a date object to a standard string format (YYYY-MM-DD).
 * @param {Date|string} date - The date to format.
 * @returns {string} - The formatted date string.
 */
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        throw new Error('Invalid date provided');
    }
    return d.toISOString().split('T')[0];
}

/**
 * Sanitizes a string by removing special characters and trimming whitespace.
 * @param {string} input - The input string.
 * @returns {string} - The sanitized string.
 */
function sanitizeString(input) {
    if (typeof input !== 'string') return '';
    // Remove HTML tags and non-alphanumeric characters except spaces, hyphens, and underscores
    return input
        .replace(/<[^>]*>/g, '')
        .replace(/[^a-zA-Z0-9\s\-_]/g, '')
        .trim();
}

/**
 * Validates if a string is a valid email format.
 * @param {string} email - The email to validate.
 * @returns {boolean} - True if valid, false otherwise.
 */
function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Logs a message with a timestamp.
 * @param {string} message - The message to log.
 * @param {string} level - The log level (INFO, WARN, ERROR).
 */
function logMessage(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${level}] ${message}`);
}

/**
 * Deep clones an object.
 * @param {Object} obj - The object to clone.
 * @returns {Object} - The cloned object.
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Formats currency to a standard string (e.g., $10.00).
 * @param {number} amount - The amount to format.
 * @param {string} currency - The currency symbol.
 * @returns {string} - The formatted currency string.
 */
function formatCurrency(amount, currency = '$') {
    if (typeof amount !== 'number' || isNaN(amount)) {
        throw new Error('Invalid amount for currency formatting');
    }
    return `${currency}${amount.toFixed(2)}`;
}

/**
 * Checks if a value is empty (null, undefined, empty string, empty array, empty object).
 * @param {any} value - The value to check.
 * @returns {boolean} - True if empty, false otherwise.
 */
function isEmpty(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
}

/**
 * Sleep function for simulating delays (useful in testing or async operations).
 * @param {number} ms - Milliseconds to sleep.
 * @returns {Promise}
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry a function a specified number of times.
 * @param {Function} fn - The function to retry.
 * @param {number} retries - Number of retries.
 * @returns {Promise<any>}
 */
async function retry(fn, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (err) {
            if (i === retries - 1) throw err;
        }
    }
}

/**
 * Mask sensitive data like credit card numbers.
 * @param {string} data - The data to mask.
 * @param {number} visibleCount - Number of visible characters at the end.
 * @returns {string} - Masked string.
 */
function maskData(data, visibleCount = 4) {
    if (!data || typeof data !== 'string') return '';
    if (data.length <= visibleCount) return data;
    const maskedPart = '*'.repeat(data.length - visibleCount);
    const visiblePart = data.slice(-visibleCount);
    return `${maskedPart}${visiblePart}`;
}

/**
 * Generate a random alphanumeric string of specified length.
 * @param {number} length - Length of the string.
 * @returns {string}
 */
function generateRandomString(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Capitalize the first letter of each word in a string.
 * @param {string} str - Input string.
 * @returns {string}
 */
function capitalizeWords(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Calculate age from date of birth.
 * @param {string|Date} dob - Date of birth.
 * @returns {number} - Age in years.
 */
function calculateAge(dob) {
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return -1;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

/**
 * Chunk an array into smaller arrays of a specified size.
 * @param {Array} array - Input array.
 * @param {number} size - Chunk size.
 * @returns {Array[]}
 */
function chunkArray(array, size) {
    if (!Array.isArray(array) || size <= 0) return [];
    const result = [];
    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
    }
    return result;
}

module.exports = {
    generateId,
    formatDate,
    sanitizeString,
    isValidEmail,
    logMessage,
    deepClone,
    formatCurrency,
    isEmpty,
    sleep,
    retry,
    maskData,
    generateRandomString,
    capitalizeWords,
    calculateAge,
    chunkArray
};
