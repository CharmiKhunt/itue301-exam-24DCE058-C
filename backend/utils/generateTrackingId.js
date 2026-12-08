const crypto = require('crypto');

/**
 * Generates a unique, human-readable SwiftParcel tracking ID.
 * Example: SP-M4X9K2-A3F1
 */
const generateTrackingId = () => {
  const timestampPart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SP-${timestampPart}-${randomPart}`;
};

module.exports = generateTrackingId;
