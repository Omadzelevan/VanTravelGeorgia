import EmailLog from '../models/EmailLog.js';
import { logger } from './logger.js';

export async function deliverTrackedEmail({ booking, type, recipient, send, dedupeKey }) {
  let log;
  if (dedupeKey) {
    log = await EmailLog.findOne({ dedupeKey });
    if (log?.status === 'sent') return true;
    if (log && log.attempts >= 10) return false;
  }
  if (!log) {
    try {
      log = await EmailLog.create({ bookingId: booking._id, reference: booking.reference, type, recipient, status: 'failed', dedupeKey, lastError: 'Delivery attempt did not finish' });
    } catch (error) {
      if (error?.code !== 11000 || !dedupeKey) throw error;
      return false; // Another worker owns the first attempt.
    }
  } else {
    log = await EmailLog.findOneAndUpdate({
      _id: log._id, status: 'failed', attempts: log.attempts,
      lastAttemptAt: { $lt: new Date(Date.now() - 60_000) }
    }, { $inc: { attempts: 1 }, lastAttemptAt: new Date(), lastError: 'Delivery attempt did not finish' }, { returnDocument: 'after' });
    if (!log) return false;
  }
  try {
    const result = await send();
    log.status = 'sent'; log.lastError = ''; log.providerId = result?.id || '';
    await log.save();
    return true;
  } catch (error) {
    log.status = 'failed';
    log.lastError = String(error?.message || 'Email delivery failed').slice(0, 1000);
    await log.save();
    logger.warn('booking_email_failed', { reference: booking.reference, type, error: log.lastError });
    return false;
  }
}
