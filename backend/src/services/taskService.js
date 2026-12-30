const Task = require('../models/Task');
const Mentor = require('../models/Mentor');
const Submission = require('../models/Submission');
const { AppError, assertValidObjectId } = require('../utils/errors');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function pickTaskFields(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim().toUpperCase() : '';
  const dueDays = Number(body.dueDays);
  const mentorId = body.mentorId;

  if (!title || !description) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Tieu de va mo ta nhiem vu la bat buoc.');
  }
  if (!Task.CATEGORIES.includes(category)) {
    throw new AppError(400, 'VALIDATION_ERROR', `Danh muc khong hop le (${Task.CATEGORIES.join(', ')}).`);
  }
  if (!Number.isInteger(dueDays) || dueDays < 1 || dueDays > 180) {
    throw new AppError(400, 'VALIDATION_ERROR', 'So ngay hoan thanh (dueDays) phai la so nguyen >= 1.');
  }
  assertValidObjectId(mentorId, 'mentorId');
  const mentorExists = await Mentor.exists({ _id: mentorId });
  if (!mentorExists) {
    throw new AppError(404, 'NOT_FOUND', 'Nguoi huong dan khong ton tai.');
  }

  return {
    title,
    description,
    category,
    mentorId,
    dueDays,
    isPublished: body.isPublished === true || body.isPublished === 'true' || body.isPublished === 'on',
    imageUrl:
      typeof body.imageUrl === 'string' && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : '/images/hero-onboarding.jpg',
  };
}

async function listTasks(query = {}, user) {
  const filter = {};
  if (user.role !== 'ADMIN') {
    filter.isPublished = true;
  } else if (query.isPublished === 'true' || query.isPublished === 'false') {
    filter.isPublished = query.isPublished === 'true';
  }

  if (query.category && query.category !== 'ALL') {
    const cat = String(query.category).trim().toUpperCase();
    if (!Task.CATEGORIES.includes(cat)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Danh muc loc khong hop le.');
    }
    filter.category = cat;
  }

  if (query.q && String(query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const tasks = await Task.find(filter)
    .populate('mentorId', 'name email department title avatarUrl')
    .sort({ dueDays: 1, createdAt: -1 })
    .lean();

  if (user.role === 'EMPLOYEE' && tasks.length > 0) {
    const subs = await Submission.find({
      employeeId: user.id,
      taskId: { $in: tasks.map((t) => t._id) },
    })
      .sort({ createdAt: -1 })
      .lean();
    const subByTask = new Map();
    for (const s of subs) {
      const key = String(s.taskId);
      if (!subByTask.has(key)) subByTask.set(key, s);
    }
    return tasks.map((t) => {
      const mySub = subByTask.get(String(t._id)) || null;
      return {
        ...t,
        mySubmission: mySub ? { _id: mySub._id, status: mySub.status } : null,
      };
    });
  }

  return tasks;
}

async function getTaskById(id, user) {
  assertValidObjectId(id, 'taskId');
  const task = await Task.findById(id)
    .populate('mentorId', 'name email department title specialty avatarUrl')
    .lean();
  if (!task || (user.role !== 'ADMIN' && !task.isPublished)) {
    throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nhiem vu hoi nhap.');
  }
  if (user.role === 'EMPLOYEE') {
    const mySubmission = await Submission.findOne({ taskId: id, employeeId: user.id })
      .sort({ createdAt: -1 })
      .lean();
    return { ...task, mySubmission: mySubmission || null };
  }
  return task;
}

async function createTask(body) {
  const data = await pickTaskFields(body);
  const created = await Task.create(data);
  return Task.findById(created._id).populate('mentorId', 'name email department title avatarUrl').lean();
}

async function updateTask(id, body) {
  assertValidObjectId(id, 'taskId');
  const current = await Task.findById(id);
  if (!current) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nhiem vu.');

  const data = await pickTaskFields(body);
  if (current.isPublished && !data.isPublished) {
    const hasSubmissions = await Submission.exists({ taskId: id });
    if (hasSubmissions) {
      throw new AppError(409, 'TASK_HAS_SUBMISSIONS', 'Khong the an nhiem vu da co nhan vien nop minh chung.');
    }
  }

  const updated = await Task.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('mentorId', 'name email department title avatarUrl')
    .lean();
  return updated;
}

async function deleteTask(id) {
  assertValidObjectId(id, 'taskId');
  const hasSubmissions = await Submission.exists({ taskId: id });
  if (hasSubmissions) {
    throw new AppError(409, 'TASK_HAS_SUBMISSIONS', 'Khong the xoa nhiem vu da co ho so minh chung.');
  }
  const deleted = await Task.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay nhiem vu.');
}

module.exports = { listTasks, getTaskById, createTask, updateTask, deleteTask };
