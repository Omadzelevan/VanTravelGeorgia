import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
  reference: { type: String, required: true, index: true },
  type: { type: String, enum: ['admin_new_booking', 'customer_received', 'customer_confirmed', 'customer_cancelled', 'customer_rescheduled', 'reminder_24h', 'reminder_48h', 'review_request'], required: true },
  dedupeKey: { type: String, sparse: true, unique: true },
  recipient: { type: String, required: true },
  status: { type: String, enum: ['sent', 'failed'], required: true, default: 'failed' },
  attempts: { type: Number, min: 1, default: 1 },
  lastAttemptAt: { type: Date, default: Date.now },
  providerId: String,
  lastError: { type: String, maxlength: 1000, default: '' }
}, { timestamps: true });

emailLogSchema.index({ status: 1, lastAttemptAt: -1 });
export default mongoose.models.EmailLog || mongoose.model('EmailLog', emailLogSchema);
