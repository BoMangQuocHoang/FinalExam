const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const { AppError } = require('../utils/errors');

function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  if (req.cookies && req.cookies.onboard_token) {
    return req.cookies.onboard_token;
  }
  return null;
}

async function resolveUser(req) {
  const token = extractToken(req);
  if (!token) return null;
  const payload = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(payload.sub).lean();
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    jobTitle: user.jobTitle,
    avatarUrl: user.avatarUrl,
    startDate: user.startDate,
  };
}

async function requireAuth(req, _res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Vui long dang nhap de tiep tuc.'));
    }
    req.user = user;
    return next();
  } catch (_err) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Phien dang nhap khong hop le hoac da het han.'));
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'Ban khong co quyen thuc hien thao tac nay.'));
    }
    return next();
  };
}

async function requireWebAuth(req, res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) return res.redirect('/login');
    req.user = user;
    res.locals.currentUser = user;
    return next();
  } catch (_err) {
    res.clearCookie('onboard_token');
    return res.redirect('/login');
  }
}

function requireWebRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.redirect('/login');
    if (!roles.includes(req.user.role)) {
      const fallback = req.user.role === 'ADMIN' ? '/dashboard' : '/my-onboarding';
      return res.redirect(fallback);
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
  requireWebAuth,
  requireWebRole,
};
