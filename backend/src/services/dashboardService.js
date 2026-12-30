const User = require('../models/User');
const Mentor = require('../models/Mentor');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Question = require('../models/Question');

async function getDashboardStats() {
  const [
    employeeCount,
    mentorCount,
    publishedTasks,
    draftTasks,
    draftSubmissions,
    submittedCount,
    approvedCount,
    rejectedCount,
    openQuestions,
    recentSubmissions,
    recentQuestions,
  ] = await Promise.all([
    User.countDocuments({ role: 'EMPLOYEE' }),
    Mentor.countDocuments({ isActive: true }),
    Task.countDocuments({ isPublished: true }),
    Task.countDocuments({ isPublished: false }),
    Submission.countDocuments({ status: 'DRAFT' }),
    Submission.countDocuments({ status: 'SUBMITTED' }),
    Submission.countDocuments({ status: 'APPROVED' }),
    Submission.countDocuments({ status: 'REJECTED' }),
    Question.countDocuments({ status: 'OPEN' }),
    Submission.find({ status: { $in: ['SUBMITTED', 'APPROVED', 'REJECTED'] } })
      .populate('taskId', 'title category')
      .populate('employeeId', 'name department avatarUrl')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Question.find()
      .populate('taskId', 'title')
      .populate('employeeId', 'name department')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const totalExpected = employeeCount * publishedTasks;
  const completedCount = approvedCount;
  const inProgressCount = draftSubmissions + submittedCount;
  const pendingCount = Math.max(0, totalExpected - completedCount - inProgressCount);

  const completionRate = totalExpected > 0 ? Math.round((completedCount / totalExpected) * 100) : 0;
  const inProgressRate = totalExpected > 0 ? Math.round((inProgressCount / totalExpected) * 100) : 0;
  const pendingRate = totalExpected > 0 ? Math.max(0, 100 - completionRate - inProgressRate) : 0;
  const maxBar = Math.max(1, pendingCount, inProgressCount, completedCount);
  const barHeight = (n) => (n > 0 ? Math.max(14, Math.round((n / maxBar) * 100)) : 6);

  return {
    summary: {
      employeeCount,
      mentorCount,
      publishedTasks,
      draftTasks,
      submittedCount,
      approvedCount,
      rejectedCount,
      openQuestions,
      completionRate,
    },
    progress: {
      completedPct: completionRate,
      inProgressPct: inProgressRate,
      pendingPct: pendingRate,
    },
    taskStatus: [
      { key: 'pending', label: 'Chờ làm', count: pendingCount, heightPct: barHeight(pendingCount) },
      { key: 'inProgress', label: 'Đang làm', count: inProgressCount, heightPct: barHeight(inProgressCount) },
      { key: 'completed', label: 'Hoàn thành', count: completedCount, heightPct: barHeight(completedCount) },
    ],
    recentSubmissions,
    recentQuestions,
  };
}

module.exports = { getDashboardStats };
