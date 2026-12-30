const taskService = require('../services/taskService');
const { asyncHandler } = require('../utils/errors');

exports.list = asyncHandler(async (req, res) => {
  const tasks = await taskService.listTasks(req.query, req.user);
  res.json({ data: tasks });
});

exports.getById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  res.json({ data: task });
});

exports.create = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body || {});
  res.status(201).json({ data: task });
});

exports.update = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body || {});
  res.json({ data: task });
});

exports.remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id);
  res.status(204).send();
});
