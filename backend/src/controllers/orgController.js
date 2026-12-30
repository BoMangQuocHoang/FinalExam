const orgService = require('../services/orgService');
const { AppError, asyncHandler } = require('../utils/errors');

exports.listDepartments = asyncHandler(async (_req, res) => {
  res.json({ data: await orgService.listDepartments() });
});

exports.createDepartment = asyncHandler(async (req, res) => {
  const dept = await orgService.createDepartment(req.body || {});
  res.status(201).json({ data: dept });
});

exports.deleteDepartment = asyncHandler(async (req, res) => {
  await orgService.deleteDepartment(req.params.id);
  res.status(204).send();
});

exports.listDocuments = asyncHandler(async (req, res) => {
  res.json({ data: await orgService.listDocuments(req.query, req.user) });
});

exports.createDocument = asyncHandler(async (req, res) => {
  const doc = await orgService.createDocument(req.body || {});
  res.status(201).json({ data: doc });
});

exports.deleteDocument = asyncHandler(async (req, res) => {
  await orgService.deleteDocument(req.params.id);
  res.status(204).send();
});

exports.uploadFile = (req, res, next) => {
  if (!req.file) {
    return next(new AppError(400, 'FILE_REQUIRED', 'Vui long chon tep anh hoac PDF de tai len.'));
  }
  return res.status(201).json({
    data: {
      url: `/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
};

exports.exportCsv = asyncHandler(async (_req, res) => {
  const csv = await orgService.buildOnboardingReportCsv();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="onboardflow-report.csv"');
  res.send(`\uFEFF${csv}`);
});
