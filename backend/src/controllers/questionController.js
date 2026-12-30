const questionService = require('../services/questionService');
const { asyncHandler } = require('../utils/errors');

exports.list = asyncHandler(async (req, res) => {
  const items = await questionService.listQuestions(req.query, req.user);
  res.json({ data: items });
});

exports.create = asyncHandler(async (req, res) => {
  const item = await questionService.createQuestion(req.body || {}, req.user);
  res.status(201).json({ data: item });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await questionService.updateQuestion(req.params.id, req.body || {}, req.user);
  res.json({ data: item });
});

exports.remove = asyncHandler(async (req, res) => {
  await questionService.deleteQuestion(req.params.id, req.user);
  res.status(204).send();
});
