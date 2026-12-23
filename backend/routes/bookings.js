import { validTravelDate } from '../../src/utils/travelDate.js';
import express from 'express';
import { randomUUID } from 'node:crypto';
import Booking from '../models/Booking.js';
import EmailLog from '../models/EmailLog.js';
import { rateLimit, validateBooking } from '../middleware/validation.js';
import { requireAdminRole } from '../middleware/auth.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';
import { sendBookingRequestEmail, sendBookingReceivedEmail, sendBookingRescheduledEmail, sendBookingStatusEmail } from '../utils/email.js';
import { getTourById } from '../utils/toursCatalog.js';
import { deliverTrackedEmail } from '../utils/trackedEmail.js';

function matchesRequest(booking, body) {
  return booking.email === body.email.trim().toLowerCase() && booking.name === body.name.trim() &&
    booking.phone === body.phone.trim() && booking.tourId === Number(body.tourId) &&
    booking.date.toISOString().slice(0, 10) === body.date && booking.guests === Number(body.guests) &&
    (booking.message || '') === (body.message || '').trim();
}

const router = express.Router();
const statusValues = ['pending', 'confirmed', 'cancelled', 'completed'];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const databaseReady = (res) => {
  if (Booking.db.readyState === 1) return true;
  res.status(503).json({ success: false, message: 'Booking service is temporarily unavailable' });
  return false;
};
async function readEmailDelivery(bookingId) {
  const logs = await EmailLog.find({ bookingId, type: { $in: ['admin_new_booking', 'customer_received'] } }).select('type status').lean();
  const sent = new Map(logs.map((log) => [log.type, log.status === 'sent']));
  return [sent.get('admin_new_booking') === true, sent.get('customer_received') === true];
}

router.post('/', rateLimit(8, 60_000), validateBooking, async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const { tourId, name, email, phone, date, guests, message = '', requestId } = req.body;
    const tour = await getTourById(tourId, ['ge', 'ar'].includes(req.body.language) ? req.body.language : 'en');
    if (!tour) return res.status(400).json({ success: false, message: 'Selected tour does not exist' });
    const guestCount = Number(guests);
    if ((tour.groupSizeMin != null && guestCount < tour.groupSizeMin) || (tour.groupSizeMax != null && guestCount > tour.groupSizeMax)) {
      return res.status(400).json({ success: false, message: 'Guest count is outside this tour’s group size limits' });
    }

    const idempotencyKey = requestId && /^[\w-]{16,80}$/.test(requestId) ? requestId : randomUUID();
    let booking = await Booking.findOne({ requestId: idempotencyKey });
    if (booking && !matchesRequest(booking, req.body)) return res.status(409).json({ success: false, message: 'Request ID already used' });
    const created = !booking;
    if (!booking) {
      booking = await Booking.create({
        requestId: idempotencyKey,
        tourId: tour.id,
        tourTitle: tour.title,
        tourLocation: tour.location || '',
        tourDuration: tour.duration || '',
        pickupLocation: tour.pickupLocation || '',
        tourIncluded: tour.included || [],
        tourExcluded: tour.excluded || [],
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        date: new Date(`${date}T12:00:00.000Z`),
        guests: Number(guests),
        message: message.trim(),
        pricePerPerson: tour.price,
        totalPrice: tour.price * Number(guests),
        currency: tour.currency || 'USD',
        language: ['ge', 'ar'].includes(req.body.language) ? req.body.language : 'en'
      });
    }

    // Email delivery is best effort; a failed provider must never undo a saved request.
    const emailResults = created ? await Promise.allSettled([
      deliverTrackedEmail({ booking, type: 'admin_new_booking', recipient: process.env.ADMIN_EMAIL || '', send: () => sendBookingRequestEmail(booking.toObject()) }),
      deliverTrackedEmail({ booking, type: 'customer_received', recipient: booking.email, send: () => sendBookingReceivedEmail(booking.toObject()) })
    ]).then(results => results.map(result => result.value === true)) : await readEmailDelivery(booking._id);

    return res.status(created ? 201 : 200).json({
      success: true,
      message: 'Booking request received. The tour is not confirmed yet.',
      reference: booking.reference,
      status: booking.status,
      emailDelivery: emailResults
    });
  } catch (error) {
    if (error?.code === 11000 && req.body.requestId) {
      const booking = await Booking.findOne({ requestId: req.body.requestId });
      if (booking && !matchesRequest(booking, req.body)) return res.status(409).json({ success: false, message: 'Request ID already used' });
      if (booking) return res.status(200).json({ success: true, message: 'Booking request received. The tour is not confirmed yet.', reference: booking.reference, status: booking.status, emailDelivery: await readEmailDelivery(booking._id) });
    }
    next(error);
  }
});

router.get('/export.csv', requireAdminRole('admin'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const filter = {};
    const status = String(req.query.status || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim().slice(0, 100);
    if (statusValues.includes(status)) filter.status = status;
    if (q) {
      const expression = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ reference: expression }, { name: expression }, { email: expression }, { phone: expression }, { tourTitle: expression }];
    }
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(10000).lean();
    const fields = ['reference', 'createdAt', 'name', 'email', 'phone', 'tourTitle', 'date', 'guests', 'pricePerPerson', 'totalPrice', 'currency', 'status', 'paymentStatus', 'message', 'internalNote'];
    const csvCell = (value) => `"${String(value ?? '').replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [fields.join(','), ...bookings.map((booking) => fields.map((key) => csvCell(booking[key] instanceof Date ? booking[key].toISOString() : booking[key])).join(','))].join('\r\n');
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="vantravelgeorgia-bookings.csv"' });
    res.send(`\uFEFF${csv}`);
  } catch (error) { next(error); }
});

router.get('/', requireAdminRole('admin'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const status = String(req.query.status || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim().slice(0, 100);
    const page = Math.max(1, Number.parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit || '20', 10)));
    const filter = statusValues.includes(status) ? { status } : {};
    if (q) {
      const expression = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ reference: expression }, { name: expression }, { email: expression }, { phone: expression }, { tourTitle: expression }];
    }
    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Booking.countDocuments(filter)
    ]);
    res.json({ success: true, bookings, pagination: { page, pages: Math.max(1, Math.ceil(total / limit)), total, limit } });
  } catch (error) { next(error); }
});

router.patch('/:id/note', requireAdminRole('admin'), auditAdminAction('booking note'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const note = req.body?.internalNote;
    if (typeof note !== 'string' || note.length > 1000) return res.status(400).json({ success: false, message: 'Internal note must be under 1000 characters' });
    const booking = await Booking.findByIdAndUpdate(req.params.id, { internalNote: note.trim() }, { returnDocument: 'after', runValidators: true });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, booking });
  } catch (error) { next(error); }
});

router.patch('/:id/payment', requireAdminRole('admin'), auditAdminAction('booking payment status'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const paymentStatus = req.body?.paymentStatus;
    if (!['unpaid', 'deposit', 'paid', 'refunded'].includes(paymentStatus)) return res.status(400).json({ success: false, message: 'Invalid payment status' });
    const booking = await Booking.findByIdAndUpdate(req.params.id, { paymentStatus }, { returnDocument: 'after', runValidators: true });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, paymentStatus: booking.paymentStatus });
  } catch (error) { next(error); }
});

router.patch('/:id/price', requireAdminRole('admin'), auditAdminAction('booking final price'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const total = Number(req.body?.totalPrice);
    if (!Number.isFinite(total) || total < 0 || total > 1_000_000_000) return res.status(400).json({ success: false, message: 'Enter a valid total price' });
    const totalPrice = Math.round(total * 100) / 100;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    booking.totalPrice = totalPrice;
    booking.pricePerPerson = Math.round((totalPrice / booking.guests) * 100) / 100;
    await booking.save();
    res.json({ success: true, totalPrice: booking.totalPrice, pricePerPerson: booking.pricePerPerson });
  } catch (error) { next(error); }
});

router.patch('/:id/date', requireAdminRole('admin'), auditAdminAction('booking date'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const rawDate = req.body?.date;
    if (!validTravelDate(rawDate)) return res.status(400).json({ success: false, message: 'Choose a valid travel date in Georgia' });
    const date = new Date(rawDate + 'T12:00:00Z');
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.date.toISOString().slice(0, 10) === rawDate) { res.locals.auditSkip = true; return res.json({ success: true, changed: false, date: booking.date }); }
    booking.date = date;
    await booking.save();
    const sent = await deliverTrackedEmail({ booking, type: 'customer_rescheduled', recipient: booking.email, send: () => sendBookingRescheduledEmail(booking.toObject()) });
    res.json({ success: true, changed: true, date: booking.date, emailDelivery: sent });
  } catch (error) { next(error); }
});

router.get('/stats/summary', requireAdminRole('admin'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const [total, byStatus, paidRevenueByCurrency] = await Promise.all([
      Booking.countDocuments(),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: '$currency', totalRevenue: { $sum: '$totalPrice' } } }])
    ]);
    res.json({ success: true, stats: { total, paidRevenueByCurrency, byStatus } });
  } catch (error) { next(error); }
});

router.patch('/:id/status', requireAdminRole('admin'), auditAdminAction('booking status'), async (req, res, next) => {
  if (!databaseReady(res)) return;
  try {
    const nextStatus = String(req.body?.status || '').trim().toLowerCase();
    if (!statusValues.includes(nextStatus)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    const previousStatus = booking.status;
    if (req.body.expectedStatus !== undefined && req.body.expectedStatus !== previousStatus) {
      return res.status(409).json({ success: false, message: 'Booking changed. Refresh before updating.' });
    }
    booking.status = nextStatus;
    await booking.save();
    if (previousStatus !== nextStatus && ['confirmed', 'cancelled'].includes(nextStatus)) {
      const status = nextStatus;
      await deliverTrackedEmail({ booking, type: status === 'confirmed' ? 'customer_confirmed' : 'customer_cancelled', recipient: booking.email, send: () => sendBookingStatusEmail(booking.toObject(), status) });
    }
    res.json({ success: true, booking });
  } catch (error) { next(error); }
});

export default router;
