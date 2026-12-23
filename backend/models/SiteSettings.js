import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
  whatsapp: { type: String, trim: true, maxlength: 300, default: '' },
  address: { type: String, trim: true, maxlength: 300, default: '' },
  facebook: { type: String, trim: true, maxlength: 500, default: '' },
  instagram: { type: String, trim: true, maxlength: 500, default: '' },
  businessHours: { type: String, trim: true, maxlength: 300, default: '' },
  businessHoursGe: { type: String, trim: true, maxlength: 300, default: '' },
  businessHoursAr: { type: String, trim: true, maxlength: 300, default: '' },
  currency: { type: String, enum: ['USD', 'GEL', 'EUR'], default: 'USD' },
  bannerTitle: { type: String, trim: true, maxlength: 140, default: '' },
  bannerTitleGe: { type: String, trim: true, maxlength: 140, default: '' },
  bannerTitleAr: { type: String, trim: true, maxlength: 140, default: '' },
  bannerImage: { type: String, trim: true, default: '' },
  cancellationPolicy: { type: String, maxlength: 5000, default: '' },
  cancellationPolicyGe: { type: String, maxlength: 5000, default: '' },
  cancellationPolicyAr: { type: String, maxlength: 5000, default: '' },
  privacyPolicy: { type: String, maxlength: 10000, default: '' },
  privacyPolicyGe: { type: String, maxlength: 10000, default: '' },
  privacyPolicyAr: { type: String, maxlength: 10000, default: '' },
  termsOfService: { type: String, maxlength: 10000, default: '' },
  termsOfServiceGe: { type: String, maxlength: 10000, default: '' },
  termsOfServiceAr: { type: String, maxlength: 10000, default: '' }
}, { timestamps: true });

export default mongoose.models.SiteSettings || mongoose.model('SiteSettings', settingsSchema);
