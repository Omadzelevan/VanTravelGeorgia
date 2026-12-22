import mongoose from 'mongoose';

const contentItemSchema = new mongoose.Schema({
  kind: { type: String, enum: ['post', 'review'], required: true, index: true },
  slug: { type: String, trim: true, lowercase: true, maxlength: 140, default: '' },
  language: { type: String, enum: ['en', 'ge', 'ar'], default: 'en' },
  title: { type: String, trim: true, maxlength: 160, default: '' },
  excerpt: { type: String, trim: true, maxlength: 500, default: '' },
  body: { type: String, maxlength: 20000, default: '' },
  coverImage: { type: String, trim: true, default: '' },
  imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
  seoTitle: { type: String, trim: true, maxlength: 70, default: '' },
  seoDescription: { type: String, trim: true, maxlength: 180, default: '' },
  displayName: { type: String, trim: true, maxlength: 100, default: '' },
  location: { type: String, trim: true, maxlength: 100, default: '' },
  rating: { type: Number, min: 1, max: 5 },
  sourceUrl: { type: String, trim: true, default: '' },
  consentConfirmed: { type: Boolean, default: false },
  response: { type: String, trim: true, maxlength: 2000, default: '' },
  status: { type: String, enum: ['draft', 'published', 'hidden'], default: 'draft', index: true },
  publishedAt: Date
}, { timestamps: true });

contentItemSchema.index({ kind: 1, slug: 1, language: 1 }, { unique: true, partialFilterExpression: { slug: { $gt: '' } } });
contentItemSchema.index({ kind: 1, status: 1, publishedAt: -1 });
export default mongoose.models.ContentItem || mongoose.model('ContentItem', contentItemSchema);
