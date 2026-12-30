const mongoose = require('mongoose');

const STATUSES = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];

const submissionSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    evidenceNote: { type: String, trim: true, default: '', maxlength: 2000 },
    evidenceUrl: { type: String, trim: true, default: '', maxlength: 500 },
    employeeConfirmed: { type: Boolean, default: false },
    status: { type: String, enum: STATUSES, default: 'DRAFT', required: true },
    reviewNote: { type: String, trim: true, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

submissionSchema.index({ employeeId: 1, status: 1 });
submissionSchema.index({ taskId: 1 });
// Prevent duplicate active or approved submissions per employee & task at DB level.
submissionSchema.index(
  { taskId: 1, employeeId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['DRAFT', 'SUBMITTED', 'APPROVED'] } },
  }
);

module.exports = mongoose.model('Submission', submissionSchema);
module.exports.STATUSES = STATUSES;
