const env = require('../config/env');
const authService = require('../services/authService');
const { asyncHandler } = require('../utils/errors');

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body || {});
  res.cookie('onboard_token', result.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(201).json({ data: result });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  const result = await authService.login(email, password);
  res.cookie('onboard_token', result.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.json({ data: result });
});

exports.logout = (_req, res) => {
  res.clearCookie('onboard_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
  });
  res.json({ data: { loggedOut: true } });
};

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.json({ data: user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.body || {});
  res.json({ data: user });
});

exports.listEmployees = asyncHandler(async (req, res) => {
  const employees = await authService.listEmployees(req.query);
  res.json({ data: employees });
});

exports.createEmployee = asyncHandler(async (req, res) => {
  const emp = await authService.createEmployee(req.body || {});
  res.status(201).json({ data: emp });
});

exports.updateEmployee = asyncHandler(async (req, res) => {
  const emp = await authService.updateEmployee(req.params.id, req.body || {});
  res.json({ data: emp });
});

exports.deleteEmployee = asyncHandler(async (req, res) => {
  await authService.deleteEmployee(req.params.id);
  res.status(204).send();
});
