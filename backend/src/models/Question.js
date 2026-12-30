const mongoose = require('mongoose');

const QUESTION_STATUSES = ['OPEN', 'ANSWERED'];

const questionSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    answer: { type: String, trim: true, default: null, maxlength: 2000 },
    status: { type: String, enum: QUESTION_STATUSES, default: 'OPEN', required: true },
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    answeredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

questionSchema.index({ employeeId: 1, status: 1 });
questionSchema.index({ taskId: 1 });

module.exports = mongoose.model('Question', questionSchema);
module.exports.QUESTION_STATUSES = QUESTION_STATUSES;
