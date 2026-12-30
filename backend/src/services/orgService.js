const Department = require('../models/Department');
const Document = require('../models/Document');
const User = require('../models/User');
const Mentor = require('../models/Mentor');
const authService = require('./authService');
const { AppError, assertValidObjectId } = require('../utils/errors');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Departments ---
async function listDepartments() {
  const [depts, empAgg, mentorAgg] = await Promise.all([
    Department.find().sort({ name: 1 }).lean(),
    User.aggregate([
      { $match: { role: 'EMPLOYEE' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]),
    Mentor.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
  ]);
  const empMap = new Map(empAgg.map((r) => [r._id, r.count]));
  const mentorMap = new Map(mentorAgg.map((r) => [r._id, r.count]));
  return depts.map((d) => ({
    ...d,
    employeeCount: empMap.get(d.name) || 0,
    mentorCount: mentorMap.get(d.name) || 0,
  }));
}

async function createDepartment(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  if (!name || !code) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Ten phong ban va ma don vi la bat buoc.');
  }
  return Department.create({
    name,
    code,
    managerName: typeof body.managerName === 'string' ? body.managerName.trim() : '',
    description: typeof body.description === 'string' ? body.description.trim() : '',
  });
}

async function deleteDepartment(id) {
  assertValidObjectId(id, 'departmentId');
  const dept = await Department.findById(id);
  if (!dept) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay phong ban.');
  const inUse = await User.exists({ department: dept.name });
  if (inUse) {
    throw new AppError(409, 'DEPARTMENT_IN_USE', 'Khong the xoa phong ban dang co nhan vien.');
  }
  await dept.deleteOne();
}

// --- Onboarding Documents ---
async function listDocuments(query = {}, user) {
  const filter = {};
  if (user.role !== 'ADMIN') filter.isPublished = true;
  if (query.category && query.category !== 'ALL') {
    const cat = String(query.category).trim().toUpperCase();
    if (!Document.DOC_CATEGORIES.includes(cat)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Danh muc tai lieu khong hop le.');
    }
    filter.category = cat;
  }
  if (query.q && String(query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$or = [{ title: regex }, { summary: regex }, { department: regex }];
  }
  return Document.find(filter).sort({ createdAt: -1 }).lean();
}

async function createDocument(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim().toUpperCase() : 'HANDBOOK';
  if (!title || !summary) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Tieu de va tom tat tai lieu la bat buoc.');
  }
  if (!Document.DOC_CATEGORIES.includes(category)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Danh muc tai lieu khong hop le.');
  }
  return Document.create({
    title,
    summary,
    category,
    department: typeof body.department === 'string' && body.department.trim() ? body.department.trim() : 'Toan cong ty',
    fileUrl: typeof body.fileUrl === 'string' ? body.fileUrl.trim() : '',
    isPublished: body.isPublished === undefined ? true : Boolean(body.isPublished),
  });
}

async function deleteDocument(id) {
  assertValidObjectId(id, 'documentId');
  const deleted = await Document.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'NOT_FOUND', 'Khong tim thay tai lieu.');
}

// --- Reports & CSV Export ---
function escapeCsvCell(val) {
  const raw = String(val ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @)
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

async function buildOnboardingReportCsv() {
  const employees = await authService.listEmployees();
  const header = ['Ho ten', 'Email', 'Phong ban', 'Chuc danh', 'Da duyet', 'Tong nhiem vu', 'Tien do (%)', 'Trang thai'];
  const rows = employees.map((e) => [
    e.name,
    e.email,
    e.department,
    e.jobTitle,
    e.approvedCount,
    e.totalTasks,
    e.progressPct,
    e.onboardingStatus,
  ]);
  return [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}

module.exports = {
  listDepartments,
  createDepartment,
  deleteDepartment,
  listDocuments,
  createDocument,
  deleteDocument,
  buildOnboardingReportCsv,
};
