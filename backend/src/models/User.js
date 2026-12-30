const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['ADMIN', 'EMPLOYEE'], default: 'EMPLOYEE', required: true },
    department: { type: String, trim: true, default: 'Engineering' },
    jobTitle: { type: String, trim: true, default: 'New Hire' },
    avatarUrl: { type: String, trim: true, default: '/images/mentor-2.jpg' },
    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
