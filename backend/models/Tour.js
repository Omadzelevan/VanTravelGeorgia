import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema({
  day: { type: Number, min: 1, required: true },
  title: { type: String, trim: true, required: true },
  activities: { type: [String], default: [] }
}, { _id: false });

const tourSchema = new mongoose.Schema({
  id: { type: Number, unique: true, required: true },
  title: { type: String, trim: true, maxlength: 120, required: true },
  titleGe: { type: String, trim: true, maxlength: 120, required: true },
  titleAr: { type: String, trim: true, maxlength: 120, default: '' },
  location: { type: String, trim: true, maxlength: 120, required: true },
  locationGe: { type: String, trim: true, maxlength: 120, required: true },
  locationAr: { type: String, trim: true, maxlength: 120, default: '' },
  duration: { type: String, trim: true, maxlength: 80, required: true },
  durationGe: { type: String, trim: true, maxlength: 80, required: true },
  durationAr: { type: String, trim: true, maxlength: 80, default: '' },
  pickupLocation: { type: String, trim: true, maxlength: 250, default: '' },
  pickupLocationGe: { type: String, trim: true, maxlength: 250, default: '' },
  pickupLocationAr: { type: String, trim: true, maxlength: 250, default: '' },
  groupSizeMin: { type: Number, min: 1 },
  groupSizeMax: { type: Number, min: 1, max: 20 },
  difficulty: { type: String, enum: ['easy', 'moderate', 'challenging', null], default: null },
  weatherPlan: { type: String, trim: true, maxlength: 1000, default: '' },
  price: { type: Number, min: 0, required: true },
  currency: { type: String, enum: ['USD', 'GEL', 'EUR'], default: 'USD' },
  category: { type: String, enum: ['mountain', 'wine', 'sea', 'culture', 'city', 'other'], required: true },
  image: { type: String, trim: true, required: true },
  imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
  imageAltGe: { type: String, trim: true, maxlength: 200, default: '' },
  imageAltAr: { type: String, trim: true, maxlength: 200, default: '' },
  videoUrl: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, maxlength: 5000, required: true },
  descriptionGe: { type: String, trim: true, maxlength: 5000, required: true },
  descriptionAr: { type: String, trim: true, maxlength: 5000, default: '' },
  highlights: { type: [String], default: [] },
  highlightsGe: { type: [String], default: [] },
  highlightsAr: { type: [String], default: [] },
  included: { type: [String], default: [] },
  includedGe: { type: [String], default: [] },
  includedAr: { type: [String], default: [] },
  excluded: { type: [String], default: [] },
  excludedGe: { type: [String], default: [] },
  excludedAr: { type: [String], default: [] },
  itinerary: { type: [itineraryItemSchema], default: [] },
  itineraryGe: { type: [itineraryItemSchema], default: [] },
  itineraryAr: { type: [itineraryItemSchema], default: [] },
  gallery: { type: [String], default: [] },
  seoTitle: { type: String, trim: true, maxlength: 70, default: '' },
  seoTitleGe: { type: String, trim: true, maxlength: 70, default: '' },
  seoTitleAr: { type: String, trim: true, maxlength: 70, default: '' },
  seoDescription: { type: String, trim: true, maxlength: 180, default: '' },
  seoDescriptionGe: { type: String, trim: true, maxlength: 180, default: '' },
  seoDescriptionAr: { type: String, trim: true, maxlength: 180, default: '' },
  weatherPlanGe: { type: String, trim: true, maxlength: 1000, default: '' },
  weatherPlanAr: { type: String, trim: true, maxlength: 1000, default: '' },
  published: { type: Boolean, default: true }
}, { timestamps: true });

tourSchema.index({ published: 1, id: 1 });
export default mongoose.models.Tour || mongoose.model('Tour', tourSchema);
