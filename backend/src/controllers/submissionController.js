const submissionService = require('../services/submissionService');
const { asyncHandler } = require('../utils/errors');

exports.list = asyncHandler(async (req, res) => {
  const items = await submissionService.listSubmissions(req.query, req.user);
  res.json({ data: items });
});

exports.getById = asyncHandler(async (req, res) => {
  const item = await submissionService.getSubmissionById(req.params.id, req.user);
  res.json({ data: item });
});

exports.create = asyncHandler(async (req, res) => {
  const item = await submissionService.createDraft(req.body || {}, req.user);
  res.status(201).json({ data: item });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await submissionService.updateDraft(req.params.id, req.body || {}, req.user);
  res.json({ data: item });
});

exports.remove = asyncHandler(async (req, res) => {
  await submissionService.deleteDraft(req.params.id, req.user);
  res.status(204).send();
});

exports.submit = asyncHandler(async (req, res) => {
  const item = await submissionService.submitDraft(req.params.id, req.user);
  res.json({ data: item });
});

exports.review = asyncHandler(async (req, res) => {
  const item = await submissionService.reviewSubmission(req.params.id, req.body || {}, req.user);
  res.json({ data: item });
});
