const dashboardService = require('../services/dashboardService');
const { asyncHandler } = require('../utils/errors');

exports.getDashboard = asyncHandler(async (_req, res) => {
  const stats = await dashboardService.getDashboardStats();
  res.json({ data: stats });
});
