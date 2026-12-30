const Submission = require('../models/Submission');
const Task = require('../models/Task');
const { AppError, assertValidObjectId } = require('../utils/errors');

async function listSubmissions(query = {}, user) {
  const filter = {};
  if (user.role === 'EMPLOYEE') {
    filter.employeeId = user.id;
  } else {
    // Admin only sees submitted/reviewed items, never employee private DRAFTs.
    filter.status = { $in: ['SUBMITTED', 'APPROVED', 'REJECTED'] };
  }

  if (query.status && query.status !== 'ALL') {
    const st = String(query.status).trim().toUpperCase();
    if (!Submission.STATUSES.includes(st)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Trang thai loc khong hop le.');
    }
    if (user.role === 'ADMIN' && st === 'DRAFT') {
      return [];
    }
    filter.status = st;
  }

  if (query.taskId) {
    assertValidObjectId(query.taskId, 'taskId');
    filter.taskId = query.taskId;
  }

  return Submission.find(filter)
    .populate('taskId', 'title category dueDays isPublished')
    .populate('employeeId', 'name email department jobTitle avatarUrl')
    .populate('reviewedBy', 'name email')
    .sort({ updatedAt: -1 })
    .lean();
}

async function getSubmissionById(id, user) {
  assertValidObjectId(id, 'submissionId');
  const sub = await Submission.findById(id)
    .populate({
      path: 'taskId',
      select: 'title category description dueDays isPublished mentorId',
      populate: { path: 'mentorId', select: 'name email department title' },
    })
    .populate('employeeId', 'name email department jobTitle avatarUrl')
    .populate('reviewedBy', 'name email')
    .lean();

  if (!sub) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay ho so minh chung.');

  const ownerId = String(sub.employeeId?._id || sub.employeeId);
  if (user.role === 'EMPLOYEE' && ownerId !== user.id) {
    throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen truy cap ho so cua nguoi khac.');
  }
  if (user.role === 'ADMIN' && sub.status === 'DRAFT') {
    throw new AppError(403, 'FORBIDDEN', 'Quan tri vien khong xem ban nhap cua nhan vien.');
  }
  return sub;
}

async function createDraft(body, user) {
  assertValidObjectId(body.taskId, 'taskId');
  const task = await Task.findById(body.taskId).lean();
  if (!task || !task.isPublished) {
    throw new AppError(409, 'TASK_UNAVAILABLE', 'Nhiem vu khong ton tai hoac chua duoc cong bo.');
  }

  const activeExisting = await Submission.exists({
    taskId: body.taskId,
    employeeId: user.id,
    status: { $in: ['DRAFT', 'SUBMITTED', 'APPROVED'] },
  });
  if (activeExisting) {
    throw new AppError(409, 'DUPLICATE_SUBMISSION', 'Ban da co minh chung dang xu ly hoac da duoc duyet cho nhiem vu nay.');
  }

  const created = await Submission.create({
    taskId: body.taskId,
    employeeId: user.id,
    evidenceNote: typeof body.evidenceNote === 'string' ? body.evidenceNote.trim() : '',
    evidenceUrl: typeof body.evidenceUrl === 'string' ? body.evidenceUrl.trim() : '',
    employeeConfirmed: Boolean(body.employeeConfirmed),
    status: 'DRAFT',
  });
  return Submission.findById(created._id)
    .populate('taskId', 'title category dueDays')
    .populate('employeeId', 'name email department jobTitle')
    .lean();
}

async function updateDraft(id, body, user) {
  assertValidObjectId(id, 'submissionId');
  const sub = await Submission.findById(id);
  if (!sub) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay ho so minh chung.');
  if (String(sub.employeeId) !== user.id) {
    throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen sua ho so nay.');
  }
  if (sub.status !== 'DRAFT') {
    throw new AppError(409, 'INVALID_STATE', 'Chi co the chinh sua khi ho so o trang thai DRAFT.');
  }

  if (body.evidenceNote !== undefined) {
    sub.evidenceNote = String(body.evidenceNote).trim();
  }
  if (body.evidenceUrl !== undefined) {
    sub.evidenceUrl = String(body.evidenceUrl).trim();
  }
  if (body.employeeConfirmed !== undefined) {
    sub.employeeConfirmed = Boolean(body.employeeConfirmed);
  }
  await sub.save();
  return Submission.findById(sub._id)
    .populate('taskId', 'title category dueDays')
    .populate('employeeId', 'name email department jobTitle')
    .lean();
}

async function deleteDraft(id, user) {
  assertValidObjectId(id, 'submissionId');
  const sub = await Submission.findById(id);
  if (!sub) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay ho so minh chung.');
  if (String(sub.employeeId) !== user.id) {
    throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen xoa ho so nay.');
  }
  if (sub.status !== 'DRAFT') {
    throw new AppError(409, 'INVALID_STATE', 'Chi co the xoa ho so o trang thai DRAFT.');
  }
  await sub.deleteOne();
}

async function submitDraft(id, user) {
  assertValidObjectId(id, 'submissionId');
  const sub = await Submission.findById(id);
  if (!sub) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay ho so minh chung.');
  if (String(sub.employeeId) !== user.id) {
    throw new AppError(403, 'FORBIDDEN', 'Ban khong co quyen gui ho so nay.');
  }
  if (sub.status !== 'DRAFT') {
    throw new AppError(409, 'INVALID_STATE', 'Ho so da duoc gui hoac da nghiem thu.');
  }

  const task = await Task.findById(sub.taskId).lean();
  if (!task || !task.isPublished) {
    throw new AppError(409, 'TASK_UNAVAILABLE', 'Nhiem vu khong con kha dung de nop minh chung.');
  }
  if (!sub.evidenceNote || !sub.evidenceNote.trim()) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Vui long nhap mo ta minh chung truoc khi gui.');
  }
  if (!sub.employeeConfirmed) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Vui long tich xac nhan da hoan thanh nhiem vu.');
  }

  sub.status = 'SUBMITTED';
  await sub.save();
  return Submission.findById(sub._id)
    .populate('taskId', 'title category dueDays')
    .populate('employeeId', 'name email department jobTitle')
    .lean();
}

async function reviewSubmission(id, body, adminUser) {
  assertValidObjectId(id, 'submissionId');
  const decision = typeof body.decision === 'string' ? body.decision.trim().toUpperCase() : '';
  const reviewNote = typeof body.reviewNote === 'string' ? body.reviewNote.trim() : '';

  if (!['APPROVED', 'REJECTED'].includes(decision)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Quyet dinh phai la APPROVED hoac REJECTED.');
  }
  if (decision === 'REJECTED' && !reviewNote) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Vui long nhap ly do khi yeu cau lam lai / tu choi.');
  }

  const sub = await Submission.findById(id);
  if (!sub) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay ho so minh chung.');
  if (sub.status !== 'SUBMITTED') {
    throw new AppError(409, 'INVALID_STATE', 'Chi co the nghiem thu ho so dang o trang thai SUBMITTED.');
  }

  sub.status = decision;
  sub.reviewNote = reviewNote || null;
  sub.reviewedBy = adminUser.id;
  sub.reviewedAt = new Date();
  await sub.save();

  return Submission.findById(sub._id)
    .populate('taskId', 'title category dueDays')
    .populate('employeeId', 'name email department jobTitle')
    .populate('reviewedBy', 'name email')
    .lean();
}

module.exports = {
  listSubmissions,
  getSubmissionById,
  createDraft,
  updateDraft,
  deleteDraft,
  submitDraft,
  reviewSubmission,
};
