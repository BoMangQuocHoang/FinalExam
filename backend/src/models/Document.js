const mongoose = require('mongoose');

const DOC_CATEGORIES = ['HANDBOOK', 'POLICY', 'GUIDE', 'BENEFIT'];

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    category: { type: String, enum: DOC_CATEGORIES, required: true, default: 'HANDBOOK' },
    department: { type: String, trim: true, default: 'Toan cong ty', maxlength: 80 },
    summary: { type: String, required: true, trim: true, maxlength: 1000 },
    fileUrl: { type: String, trim: true, default: '', maxlength: 500 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
module.exports.DOC_CATEGORIES = DOC_CATEGORIES;
