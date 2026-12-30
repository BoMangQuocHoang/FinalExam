const Mentor = require('../models/Mentor');
const Task = require('../models/Task');
const { AppError, assertValidObjectId } = require('../utils/errors');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickMentorFields(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!name || !email || !department || !title) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ten, email, phong ban va chuc danh la bat buoc.');
  }
  return {
    name,
    email,
    department,
    title,
    specialty: typeof body.specialty === 'string' ? body.specialty.trim() : '',
    avatarUrl:
      typeof body.avatarUrl === 'string' && body.avatarUrl.trim()
        ? body.avatarUrl.trim()
        : '/images/mentor-1.jpg',
    isActive: body.isActive === undefined ? true : Boolean(body.isActive),
  };
}

async function listMentors(query = {}) {
  const filter = {};
  if (query.q && String(query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$or = [{ name: regex }, { department: regex }, { specialty: regex }];
  }
  if (query.department && String(query.department).trim()) {
    filter.department = String(query.department).trim();
  }
  return Mentor.find(filter).sort({ createdAt: -1 }).lean();
}

async function createMentor(body) {
  const data = pickMentorFields(body);
  return Mentor.create(data);
}

async function updateMentor(id, body) {
  assertValidObjectId(id, 'mentorId');
  const data = pickMentorFields(body);
  const mentor = await Mentor.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!mentor) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nguoi huong dan.');
  return mentor;
}

async function deleteMentor(id) {
  assertValidObjectId(id, 'mentorId');
  const linked = await Task.exists({ mentorId: id });
  if (linked) {
    throw new AppError(409, 'MENTOR_IN_USE', 'Khong the xoa nguoi huong dan dang phu trach nhiem vu.');
  }
  const deleted = await Mentor.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nguoi huong dan.');
}

module.exports = { listMentors, createMentor, updateMentor, deleteMentor };
