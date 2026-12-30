const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploadMiddleware } = require('../middleware/upload');
const authCtrl = require('../controllers/authController');
const mentorCtrl = require('../controllers/mentorController');
const taskCtrl = require('../controllers/taskController');
const subCtrl = require('../controllers/submissionController');
const qCtrl = require('../controllers/questionController');
const dashCtrl = require('../controllers/dashboardController');
const orgCtrl = require('../controllers/orgController');

const router = express.Router();

// 1-3. Auth
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.post('/auth/logout', authCtrl.logout);

router.use(requireAuth);

// 3-8. Profile & Employees CRUD
router.get('/profile', authCtrl.getProfile);
router.put('/profile', authCtrl.updateProfile);
router.get('/users', requireRole('ADMIN'), authCtrl.listEmployees);
router.post('/users', requireRole('ADMIN'), authCtrl.createEmployee);
router.put('/users/:id', requireRole('ADMIN'), authCtrl.updateEmployee);
router.delete('/users/:id', requireRole('ADMIN'), authCtrl.deleteEmployee);

// 9-12. Mentors
router.get('/mentors', mentorCtrl.list);
router.post('/mentors', requireRole('ADMIN'), mentorCtrl.create);
router.put('/mentors/:id', requireRole('ADMIN'), mentorCtrl.update);
router.delete('/mentors/:id', requireRole('ADMIN'), mentorCtrl.remove);

// 13-17. Onboarding Tasks
router.get('/tasks', taskCtrl.list);
router.post('/tasks', requireRole('ADMIN'), taskCtrl.create);
router.get('/tasks/:id', taskCtrl.getById);
router.put('/tasks/:id', requireRole('ADMIN'), taskCtrl.update);
router.delete('/tasks/:id', requireRole('ADMIN'), taskCtrl.remove);

// 18-24. Submissions (Checklist Evidence & Acceptance)
router.get('/submissions', subCtrl.list);
router.post('/submissions', requireRole('EMPLOYEE'), subCtrl.create);
router.get('/submissions/:id', subCtrl.getById);
router.put('/submissions/:id', requireRole('EMPLOYEE'), subCtrl.update);
router.delete('/submissions/:id', requireRole('EMPLOYEE'), subCtrl.remove);
router.put('/submissions/:id/submit', requireRole('EMPLOYEE'), subCtrl.submit);
router.put('/submissions/:id/review', requireRole('ADMIN'), subCtrl.review);

// 25-28. Questions & Mentor Q&A
router.get('/questions', qCtrl.list);
router.post('/questions', requireRole('EMPLOYEE'), qCtrl.create);
router.put('/questions/:id', qCtrl.update);
router.delete('/questions/:id', qCtrl.remove);

// 29-34. Departments & Documents
router.get('/departments', orgCtrl.listDepartments);
router.post('/departments', requireRole('ADMIN'), orgCtrl.createDepartment);
router.delete('/departments/:id', requireRole('ADMIN'), orgCtrl.deleteDepartment);
router.get('/documents', orgCtrl.listDocuments);
router.post('/documents', requireRole('ADMIN'), orgCtrl.createDocument);
router.delete('/documents/:id', requireRole('ADMIN'), orgCtrl.deleteDocument);

// 35-37. Upload, Dashboard & Report CSV
router.post('/upload', uploadMiddleware.single('file'), orgCtrl.uploadFile);
router.get('/dashboard', requireRole('ADMIN'), dashCtrl.getDashboard);
router.get('/reports/export.csv', requireRole('ADMIN'), orgCtrl.exportCsv);

module.exports = router;
