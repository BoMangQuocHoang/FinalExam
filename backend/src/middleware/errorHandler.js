const { AppError } = require('../utils/errors');

function errorHandler(err, req, res, _next) {
  let status = err instanceof AppError ? err.status : 500;
  let code = err instanceof AppError ? err.code : 'INTERNAL_ERROR';
  let message = err instanceof AppError ? err.message : 'Da xay ra loi he thong.';

  if (err.name === 'ValidationError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  } else if (err.name === 'CastError') {
    status = 400;
    code = 'INVALID_ID';
    message = 'Dinh dang ID khong hop le.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    code = 'FILE_TOO_LARGE';
    message = 'Kich thuoc tep vuot qua gioi han 5MB.';
  } else if (err.code === 11000) {
    status = 409;
    code = 'CONFLICT';
    message = 'Du lieu da ton tai hoac bi trung trang thai duy nhat.';
  }

  if (status === 500) {
    console.error('[ERROR]', err);
  }

  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({ error: { code, message } });
  }

  return res.status(status).render('error', {
    title: `Loi ${status}`,
    status,
    message,
    currentUser: req.user || null,
  });
}

module.exports = { errorHandler };
