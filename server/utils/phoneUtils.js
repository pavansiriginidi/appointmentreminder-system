import { AppError } from '../middleware/errorHandler.js';

/**
 * Normalize Indian phone numbers to E.164 format.
 * Accepts 10-digit numbers, 12-digit numbers with country code, or +91 prefixed numbers.
 * Returns a normalized +91XXXXXXXXXX string.
 */
export const normalizeIndianPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') {
    throw new AppError('Phone number is required', 400);
  }

const cleaned = phone.replace(/[^
\d+]/g, '');
  let digits = cleaned;

  if (digits.startsWith('+')) {
    if (!digits.startsWith('+91')) {
      throw new AppError('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.', 400);
    }
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new AppError('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.', 400);
  }

  return `+91${digits}`;
};
