const mongoose = require('mongoose');

const CATEGORIES = ['SETUP', 'CULTURE', 'SECURITY', 'ROLE'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    category: { type: String, enum: CATEGORIES, required: true, default: 'SETUP' },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mentor', required: true },
    dueDays: { type: Number, required: true, min: 1, max: 180, default: 3 },
    isPublished: { type: Boolean, default: false },
    imageUrl: { type: String, trim: true, default: '/images/hero-onboarding.jpg' },
  },
  { timestamps: true }
);

taskSchema.index({ isPublished: 1, category: 1 });
taskSchema.index({ mentorId: 1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.CATEGORIES = CATEGORIES;
