import { travelToday } from '../../src/utils/travelDate.js';
import Booking from '../models/Booking.js';
import { deliverTrackedEmail } from './trackedEmail.js';
import { sendBookingReminderEmail, sendReviewRequestEmail } from './email.js';

let running = false;
const utcDay = (offset) => {
  const day = new Date(travelToday());
  day.setUTCHours(0, 0, 0, 0);
  day.setUTCDate(day.getUTCDate() + offset);
  return day;
};

export async function processBookingEmails() {
  if (running || Booking.db.readyState !== 1) return;
  running = true;
  try {
    for (const [days, type] of [[1, 'reminder_24h'], [2, 'reminder_48h']]) {
      const start = utcDay(days);
      const end = utcDay(days + 1);
      const bookings = await Booking.find({ status: 'confirmed', date: { $gte: start, $lt: end } }).lean();
      for (const booking of bookings) {
        const dateKey = booking.date.toISOString().slice(0, 10);
        await deliverTrackedEmail({
          booking, type, recipient: booking.email, dedupeKey: `${type}:${booking._id}:${dateKey}`,
          send: () => sendBookingReminderEmail(booking, days)
        });
      }
    }
    const reviewStart = utcDay(-7);
    const today = utcDay(0);
    const completedBookings = await Booking.find({ status: { $in: ['confirmed', 'completed'] }, date: { $gte: reviewStart, $lt: today } }).lean();
    for (const booking of completedBookings) {
      const dateKey = booking.date.toISOString().slice(0, 10);
      await deliverTrackedEmail({
        booking, type: 'review_request', recipient: booking.email, dedupeKey: `review:${booking._id}:${dateKey}`,
        send: () => sendReviewRequestEmail(booking)
      });
    }
  } finally {
    running = false;
  }
}
