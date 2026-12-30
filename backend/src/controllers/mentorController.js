const mentorService = require('../services/mentorService');
const { asyncHandler } = require('../utils/errors');

exports.list = asyncHandler(async (req, res) => {
  const mentors = await mentorService.listMentors(req.query);
  res.json({ data: mentors });
});

exports.create = asyncHandler(async (req, res) => {
  const mentor = await mentorService.createMentor(req.body || {});
  res.status(201).json({ data: mentor });
});

exports.update = asyncHandler(async (req, res) => {
  const mentor = await mentorService.updateMentor(req.params.id, req.body || {});
  res.json({ data: mentor });
});

exports.remove = asyncHandler(async (req, res) => {
  await mentorService.deleteMentor(req.params.id);
  res.status(204).send();
});
