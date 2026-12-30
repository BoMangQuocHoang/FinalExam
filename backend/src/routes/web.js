const express = require('express');
const { requireWebAuth, requireWebRole } = require('../middleware/auth');
const webCtrl = require('../controllers/webController');

const router = express.Router();

router.get('/', webCtrl.home);
router.get('/login', webCtrl.loginPage);
router.get('/register', webCtrl.loginPage);
router.get('/offline', webCtrl.offlinePage);

router.use(requireWebAuth);

router.get('/dashboard', requireWebRole('ADMIN'), webCtrl.dashboardPage);
router.get('/employees', requireWebRole('ADMIN'), webCtrl.employeesPage);
router.get('/tasks', requireWebRole('ADMIN'), webCtrl.tasksPage);
router.get('/tasks/new', requireWebRole('ADMIN'), webCtrl.taskFormPage);
router.get('/tasks/:id/edit', requireWebRole('ADMIN'), webCtrl.taskFormPage);
router.get('/mentors', requireWebRole('ADMIN'), webCtrl.mentorsPage);
router.get('/submissions', requireWebRole('ADMIN'), webCtrl.submissionsPage);
router.get('/submissions/:id', requireWebRole('ADMIN'), webCtrl.submissionDetailPage);
router.get('/questions', requireWebRole('ADMIN'), webCtrl.questionsPage);
router.get('/documents', requireWebRole('ADMIN'), webCtrl.documentsPage);
router.get('/departments', requireWebRole('ADMIN'), webCtrl.departmentsPage);
router.get('/reports', requireWebRole('ADMIN'), webCtrl.reportsPage);

router.get('/my-onboarding', requireWebRole('EMPLOYEE'), webCtrl.myOnboardingPage);

module.exports = router;
