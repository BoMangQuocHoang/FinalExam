const Question = require('../models/Question');
const Task = require('../models/Task');
const { AppError, assertValidObjectId } = require('../utils/errors');

async function listQuestions(query = {}, user) {
  const filter = {};
  if (user.role === 'EMPLOYEE') {
    filter.employeeId = user.id;
  }
  if (query.status && query.status !== 'ALL') {
    const st = String(query.status).trim().toUpperCase();
    if (!Question.QUESTION_STATUSES.includes(st)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Trang thai cau hoi khong hop le.');
    }
    filter.status = st;
  }
  if (query.taskId) {
    assertValidObjectId(query.taskId, 'taskId');
    filter.taskId = query.taskId;
  }

  return Question.find(filter)
    .populate('taskId', 'title category')
    .populate('employeeId', 'name email department avatarUrl')
    .populate('answeredBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();
}

async function createQuestion(body, user) {
  const text = typeof body.question === 'string' ? body.question.trim() : '';
  if (!text) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Noi dung cau hoi khong duoc de trong.');
  }

  let taskId = null;
  if (body.taskId) {
    assertValidObjectId(body.taskId, 'taskId');
    const task = await Task.findById(body.taskId).lean();
    if (!task || !task.isPublished) {
      throw new AppError(404, 'NOT_FOUND', 'Nhiem vu lien ket khong ton tai hoac chua cong bo.');
    }
    taskId = task._id;
  }

  const created = await Question.create({
    taskId,
    employeeId: user.id,
    question: text,
    status: 'OPEN',
  });

  return Question.findById(created._id)
    .populate('taskId', 'title category')
    .populate('employeeId', 'name email department')
    .lean();
}

async function updateQuestion(id, body, user) {
  assertValidObjectId(id, 'questionId');
  const q = await Question.findById(id);
  if (!q) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay cau hoi.');

  if (user.role === 'ADMIN') {
    const answer = typeof body.answer === 'string' ? body.answer.trim() : '';
    if (!answer) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Noi dung tra loi khong duoc de trong.');
    }
    q.answer = answer;
    q.status = 'ANSWERED';
    q.answeredBy = user.id;
    q.answeredAt = new Date();
    await q.save();
  } else {
    if (String(q.employeeId) !== user.id) {
      throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen sua cau hoi cua nguoi khac.');
    }
    if (q.status !== 'OPEN') {
      throw new AppError(409, 'INVALID_STATE', 'Cau hoi da duoc tra loi, khong the chinh sua.');
    }
    const text = typeof body.question === 'string' ? body.question.trim() : '';
    if (!text) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Noi dung cau hoi khong duoc de trong.');
    }
    q.question = text;
    await q.save();
  }

  return Question.findById(q._id)
    .populate('taskId', 'title category')
    .populate('employeeId', 'name email department')
    .populate('answeredBy', 'name email')
    .lean();
}

async function deleteQuestion(id, user) {
  assertValidObjectId(id, 'questionId');
  const q = await Question.findById(id);
  if (!q) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay cau hoi.');

  if (user.role === 'EMPLOYEE') {
    if (String(q.employeeId) !== user.id) {
      throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen xoa cau hoi nay.');
    }
    if (q.status !== 'OPEN') {
      throw new AppError(409, 'INVALID_STATE', 'Chi co the xoa cau hoi khi chua duoc tra loi.');
    }
  }
  await q.deleteOne();
}

module.exports = { listQuestions, createQuestion, updateQuestion, deleteQuestion };
