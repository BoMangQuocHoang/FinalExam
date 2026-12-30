const mongoose = require('mongoose');

class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'INVALID_ID', `${label} khong hop le.`);
  }
}

module.exports = { AppError, asyncHandler, assertValidObjectId };
