const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Question = require('../models/Question');
const { AppError, assertValidObjectId } = require('../utils/errors');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    jobTitle: user.jobTitle,
    avatarUrl: user.avatarUrl,
    startDate: user.startDate,
  };
}

async function register(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const department =
    typeof body.department === 'string' && body.department.trim()
      ? body.department.trim()
      : 'Engineering';
  const jobTitle =
    typeof body.jobTitle === 'string' && body.jobTitle.trim()
      ? body.jobTitle.trim()
      : 'Nhan vien moi';

  if (!name || !email || !password) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ho ten, email va mat khau la bat buoc.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Dinh dang email khong hop le.');
  }
  if (password.length < 6) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Mat khau phai co it nhat 6 ky tu.');
  }

  const exists = await User.exists({ email });
  if (exists) {
    throw new AppError(409, 'EMAIL_EXISTS', 'Email nay da duoc dang ky.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  // Always enforce EMPLOYEE role on self-registration regardless of client payload.
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'EMPLOYEE',
    department,
    jobTitle,
    avatarUrl: '/images/mentor-2.jpg',
  });
  const token = jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
  return { token, user: formatUser(user) };
}

async function login(email, password) {
  if (!email || !password) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email va mat khau la bat buoc.');
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung.');
  }
  const valid = await bcrypt.compare(String(password), user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email hoac mat khau khong dung.');
  }
  const token = jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
  return { token, user: formatUser(user) };
}

async function getProfile(userId) {
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nguoi dung.');
  return formatUser(user);
}

async function updateProfile(userId, body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ho ten khong duoc de trong.');
  }
  const updates = { name };
  if (typeof body.jobTitle === 'string' && body.jobTitle.trim()) {
    updates.jobTitle = body.jobTitle.trim();
  }
  const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true });
  if (!user) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nguoi dung.');
  return formatUser(user);
}

async function listEmployees(query = {}) {
  const filter = { role: 'EMPLOYEE' };
  if (query.q && String(query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { department: regex }, { jobTitle: regex }];
  }
  if (query.department && String(query.department).trim()) {
    filter.department = String(query.department).trim();
  }

  const [users, publishedCount, approvedAgg] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).lean(),
    Task.countDocuments({ isPublished: true }),
    Submission.aggregate([
      { $match: { status: 'APPROVED' } },
      { $group: { _id: '$employeeId', count: { $sum: 1 } } },
    ]),
  ]);

  const approvedMap = new Map(approvedAgg.map((r) => [String(r._id), r.count]));
  return users.map((u) => {
    const approvedCount = approvedMap.get(String(u._id)) || 0;
    const progressPct =
      publishedCount > 0 ? Math.min(100, Math.round((approvedCount / publishedCount) * 100)) : 0;
    return {
      ...formatUser(u),
      approvedCount,
      totalTasks: publishedCount,
      progressPct,
      onboardingStatus: publishedCount > 0 && approvedCount >= publishedCount ? 'COMPLETED' : 'ONBOARDING',
    };
  });
}

async function createEmployee(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const jobTitle = typeof body.jobTitle === 'string' ? body.jobTitle.trim() : '';
  const password =
    typeof body.password === 'string' && body.password.trim()
      ? body.password.trim()
      : env.demoEmployeePassword;

  if (!name || !email || !department) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ho ten, email va phong ban la bat buoc.');
  }
  if (password.length < 6) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Mat khau phai co it nhat 6 ky tu.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.create({
    name,
    email,
    passwordHash,
    role: 'EMPLOYEE',
    department,
    jobTitle: jobTitle || 'Nhan vien moi',
    avatarUrl:
      typeof body.avatarUrl === 'string' && body.avatarUrl.trim()
        ? body.avatarUrl.trim()
        : '/images/mentor-2.jpg',
    startDate: body.startDate ? new Date(body.startDate) : new Date(),
  });
  return formatUser(created);
}

async function updateEmployee(id, body) {
  assertValidObjectId(id, 'employeeId');
  const existing = await User.findById(id);
  if (!existing || existing.role !== 'EMPLOYEE') {
    throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nhan vien.');
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  if (!name || !department) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ho ten va phong ban la bat buoc.');
  }

  existing.name = name;
  existing.department = department;
  if (typeof body.jobTitle === 'string' && body.jobTitle.trim()) {
    existing.jobTitle = body.jobTitle.trim();
  }
  if (typeof body.avatarUrl === 'string' && body.avatarUrl.trim()) {
    existing.avatarUrl = body.avatarUrl.trim();
  }
  await existing.save();
  return formatUser(existing);
}

async function deleteEmployee(id) {
  assertValidObjectId(id, 'employeeId');
  const existing = await User.findById(id);
  if (!existing || existing.role !== 'EMPLOYEE') {
    throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nhan vien.');
  }
  const [hasSubs, hasQs] = await Promise.all([
    Submission.exists({ employeeId: id }),
    Question.exists({ employeeId: id }),
  ]);
  if (hasSubs || hasQs) {
    throw new AppError(409, 'EMPLOYEE_HAS_RECORDS', 'Khong the xoa nhan vien da co minh chung hoac cau hoi.');
  }
  await existing.deleteOne();
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  listEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
