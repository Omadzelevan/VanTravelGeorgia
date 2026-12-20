import express from 'express';
import EmailLog from '../models/EmailLog.js';
import Booking from '../models/Booking.js';
import { requireAdminRole } from '../middleware/auth.js';
import { sendBookingReceivedEmail, sendBookingReminderEmail, sendBookingRequestEmail, sendBookingRescheduledEmail, sendBookingStatusEmail, sendReviewRequestEmail } from '../utils/email.js';

const router = express.Router();

router.get('/', requireAdminRole('admin'), async (req, res, next) => {
  try {
    const filter = {};
    if (['sent', 'failed'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.bookingId) filter.bookingId = req.query.bookingId;
    const logs = await EmailLog.find(filter).sort({ lastAttemptAt: -1 }).limit(100).lean();
    res.json({ success: true, logs });
  } catch (error) { next(error); }
});

router.post('/:id/retry', requireAdminRole('admin'), async (req, res, next) => {
  try {
    let log = await EmailLog.findById(req.params.id);
    if (!log) return res.status(404).json({ success: false, message: 'Email log not found' });
    if (log.status === 'sent') return res.status(409).json({ success: false, message: 'This email was already accepted for delivery' });
    if (log.attempts >= 10) return res.status(429).json({ success: false, message: 'Retry limit reached' });
    const booking = await Booking.findById(log.bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Related booking not found' });

    if (["customer_cancelled", "customer_confirmed"].includes(log.type) && log.type !== "customer_" + booking.status) return res.status(409).json({ success: false, message: "Status has changed" });
    log = await EmailLog.findOneAndUpdate({ _id: log._id, status: "failed", attempts: log.attempts, lastAttemptAt: { $lt: new Date(Date.now() - 60000) } }, { $inc: { attempts: 1 }, lastAttemptAt: new Date() }, { returnDocument: 'after' });
    if (!log) return res.status(409).json({ success: false, message: "Wait one minute and refresh before retrying" });
    try {
      let result;
      if (log.type === 'admin_new_booking') result = await sendBookingRequestEmail(booking.toObject());
      else if (log.type === 'customer_received') result = await sendBookingReceivedEmail(booking.toObject());
      else if (log.type === 'customer_confirmed' || log.type === 'customer_cancelled') result = await sendBookingStatusEmail(booking.toObject(), log.type === 'customer_confirmed' ? 'confirmed' : 'cancelled');
      else if (log.type === 'customer_rescheduled') result = await sendBookingRescheduledEmail(booking.toObject());
      else if (log.type === 'review_request') result = await sendReviewRequestEmail(booking.toObject());
      else result = await sendBookingReminderEmail(booking.toObject(), log.type === 'reminder_24h' ? 1 : 2);
      log.status = 'sent'; log.lastError = ''; log.providerId = result?.id || '';
    } catch (error) {
      log.status = 'failed'; log.lastError = String(error?.message || 'Email delivery failed').slice(0, 1000);
    }
    await log.save();
    res.json({ success: true, log });
  } catch (error) { next(error); }
});

export default router;
