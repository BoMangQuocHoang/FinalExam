const authService = require('../services/authService');
const mentorService = require('../services/mentorService');
const taskService = require('../services/taskService');
const submissionService = require('../services/submissionService');
const questionService = require('../services/questionService');
const dashboardService = require('../services/dashboardService');
const orgService = require('../services/orgService');
const Task = require('../models/Task');
const Document = require('../models/Document');
const { asyncHandler } = require('../utils/errors');

exports.home = (req, res) => {
  if (!req.cookies?.onboard_token) return res.redirect('/login');
  return res.redirect('/dashboard');
};

exports.loginPage = asyncHandler(async (req, res) => {
  if (req.cookies?.onboard_token) return res.redirect('/dashboard');
  const departments = await orgService.listDepartments();
  const mode = req.path === '/register' ? 'register' : 'login';
  res.render('login', {
    title: mode === 'register' ? 'Dang ky - OnboardFlow' : 'Dang nhap - OnboardFlow',
    currentUser: null,
    departments,
    mode,
  });
});

exports.dashboardPage = asyncHandler(async (req, res) => {
  const [stats, employees] = await Promise.all([
    dashboardService.getDashboardStats(),
    authService.listEmployees(),
  ]);
  res.render('dashboard', {
    title: 'Dashboard - OnboardFlow',
    activeNav: 'dashboard',
    stats,
    employees,
    notifCount: stats.summary.submittedCount + stats.summary.openQuestions,
  });
});

exports.employeesPage = asyncHandler(async (req, res) => {
  const [employees, departments] = await Promise.all([
    authService.listEmployees(req.query),
    orgService.listDepartments(),
  ]);
  res.render('employees', {
    title: 'Quan ly nhan vien - OnboardFlow',
    activeNav: 'employees',
    employees,
    departments,
    filters: req.query,
  });
});

exports.tasksPage = asyncHandler(async (req, res) => {
  const [tasks, mentors] = await Promise.all([
    taskService.listTasks(req.query, req.user),
    mentorService.listMentors(),
  ]);
  res.render('tasks', {
    title: 'Nhiem vu hoi nhap - OnboardFlow',
    activeNav: 'tasks',
    tasks,
    mentors,
    filters: req.query,
    categories: Task.CATEGORIES,
  });
});

exports.taskFormPage = asyncHandler(async (req, res) => {
  const mentors = await mentorService.listMentors();
  const task = req.params.id ? await taskService.getTaskById(req.params.id, req.user) : null;
  res.render('task-form', {
    title: task ? 'Sua nhiem vu - OnboardFlow' : 'Tao nhiem vu - OnboardFlow',
    activeNav: 'tasks',
    task,
    mentors,
    categories: Task.CATEGORIES,
  });
});

exports.mentorsPage = asyncHandler(async (req, res) => {
  const [mentors, departments] = await Promise.all([
    mentorService.listMentors(req.query),
    orgService.listDepartments(),
  ]);
  res.render('mentors', {
    title: 'Nguoi huong dan - OnboardFlow',
    activeNav: 'mentors',
    mentors,
    departments,
    filters: req.query,
  });
});

exports.submissionsPage = asyncHandler(async (req, res) => {
  const submissions = await submissionService.listSubmissions(req.query, req.user);
  res.render('submissions', {
    title: 'Nghiem thu minh chung - OnboardFlow',
    activeNav: 'submissions',
    submissions,
    filters: req.query,
  });
});

exports.submissionDetailPage = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionById(req.params.id, req.user);
  res.render('submission-detail', {
    title: 'Chi tiet nghiem thu - OnboardFlow',
    activeNav: 'submissions',
    submission,
  });
});

exports.questionsPage = asyncHandler(async (req, res) => {
  const questions = await questionService.listQuestions(req.query, req.user);
  res.render('questions', {
    title: 'Hoi dap hoi nhap - OnboardFlow',
    activeNav: 'questions',
    questions,
    filters: req.query,
  });
});

exports.documentsPage = asyncHandler(async (req, res) => {
  const [documents, departments] = await Promise.all([
    orgService.listDocuments(req.query, req.user),
    orgService.listDepartments(),
  ]);
  res.render('documents', {
    title: 'Tai lieu hoi nhap - OnboardFlow',
    activeNav: 'documents',
    documents,
    departments,
    categories: Document.DOC_CATEGORIES,
    filters: req.query,
  });
});

exports.departmentsPage = asyncHandler(async (_req, res) => {
  const departments = await orgService.listDepartments();
  res.render('departments', {
    title: 'Don vi & Phong ban - OnboardFlow',
    activeNav: 'departments',
    departments,
  });
});

exports.reportsPage = asyncHandler(async (_req, res) => {
  const [stats, employees] = await Promise.all([
    dashboardService.getDashboardStats(),
    authService.listEmployees(),
  ]);
  res.render('reports', {
    title: 'Bao cao hoi nhap - OnboardFlow',
    activeNav: 'reports',
    stats,
    employees,
  });
});

exports.myOnboardingPage = asyncHandler(async (req, res) => {
  const [tasks, submissions, questions, documents] = await Promise.all([
    taskService.listTasks(req.query, req.user),
    submissionService.listSubmissions({}, req.user),
    questionService.listQuestions({}, req.user),
    orgService.listDocuments({}, req.user),
  ]);
  const approved = submissions.filter((s) => s.status === 'APPROVED').length;
  const progress = tasks.length > 0 ? Math.round((approved / tasks.length) * 100) : 0;
  res.render('my-onboarding', {
    title: 'Hoi nhap cua toi - OnboardFlow',
    activeNav: 'my-onboarding',
    tasks,
    submissions,
    questions,
    documents,
    progress,
    categories: Task.CATEGORIES,
    filters: req.query,
  });
});

exports.offlinePage = (_req, res) => {
  res.render('offline', { title: 'Ngoai tuyen - OnboardFlow', currentUser: null });
};
