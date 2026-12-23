import { validTravelDate } from '../../src/utils/travelDate.js';
// backend/middleware/validation.js
export const validateBooking = (req, res, next) => {
  const {
    tourId,
    name,
    email,
    phone,
    date,
    guests,
    message
  } = req.body || {};

  const errors = [];
  const normalizedTourId = Number(tourId);
  const normalizedGuests = Number(guests);

  // Required fields
  if (!Number.isInteger(normalizedTourId) || normalizedTourId < 1) {
    errors.push('Valid tour ID is required');
  }
  if (typeof name !== 'string' || name.trim().length < 2) errors.push('Valid name is required');
  if (typeof name === 'string' && name.trim().length > 100) errors.push('Name is too long');
  if (!email || !isValidEmail(email)) errors.push('Valid email is required');
  if (typeof phone !== 'string' || !isValidPhone(phone)) errors.push('Valid phone number is required');
  if (!date) errors.push('Date is required');
  if (!Number.isInteger(normalizedGuests) || normalizedGuests < 1 || normalizedGuests > 20) {
    errors.push('Guests must be between 1 and 20');
  }
  if (typeof message !== 'undefined' && (typeof message !== 'string' || message.length > 2000)) errors.push('Message is too long');

  if (!validTravelDate(date)) errors.push('Choose a valid date today or later in Georgia');
  const key = req.body?.requestId;
  if (key !== undefined && (typeof key !== 'string' || !/^[\w-]{16,80}$/.test(key))) errors.push('Invalid request ID');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

export const validateContact = (req, res, next) => {
  const { name, email, phone, subject, message } = req.body || {};

  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2) errors.push('Valid name is required');
  if (typeof name === 'string' && name.trim().length > 100) errors.push('Name is too long');
  if (!email || !isValidEmail(email)) errors.push('Valid email is required');
  if (phone && (typeof phone !== 'string' || !isValidPhone(phone))) errors.push('Valid phone number is required');
  if (typeof subject !== 'string' || subject.trim().length < 3) errors.push('Subject is required');
  if (typeof subject === 'string' && subject.trim().length > 140) errors.push('Subject is too long');
  if (typeof message !== 'string' || message.trim().length < 10) errors.push('Message must be at least 10 characters');
  if (typeof message === 'string' && message.trim().length > 2000) errors.push('Message is too long');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Helper function
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && email.length <= 254 && emailRegex.test(email);
}

function isValidPhone(phone) {
  const normalized = String(phone).replace(/\s+/g, '');
  const phoneRegex = /^\+?[0-9]{8,20}$/;
  return phoneRegex.test(normalized);
}

export const rateLimit = (maxRequests = 5, windowMs = 60000) => {
  const requests = new Map();
  setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [ip, times] of requests) if (times.at(-1) <= cutoff) requests.delete(ip);
  }, windowMs).unref();

  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean up old entries
    if (requests.has(ip)) {
      const userRequests = requests.get(ip).filter(time => time > windowStart);
      requests.set(ip, userRequests);
    }

    const userRequests = requests.get(ip) || [];

    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later'
      });
    }

    userRequests.push(now);
    requests.set(ip, userRequests);

    next();
  };
};

export const validatePagination = (req, res, next) => {
  const page = Number.parseInt(req.query.page ?? '1', 10);
  const limit = Number.parseInt(req.query.limit ?? '20', 10);

  if (!Number.isInteger(page) || page < 1) {
    return res.status(400).json({
      success: false,
      message: 'Invalid page value'
    });
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      message: 'Invalid limit value. Allowed range is 1-100'
    });
  }

  req.pagination = { page, limit };
  next();
};
