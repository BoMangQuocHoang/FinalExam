const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const multer = require('multer');
const { AppError } = require('../utils/errors');

// Vercel serverless has a read-only filesystem outside /tmp.
const UPLOAD_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'onboardflow-uploads')
  : path.join(__dirname, '../../public/uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME[file.mimetype];
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME[file.mimetype]) {
      return cb(new AppError(400, 'INVALID_FILE_TYPE', 'Chi ho tro file JPG, PNG, WEBP hoac PDF (toi da 5MB).'));
    }
    return cb(null, true);
  },
});

module.exports = { uploadMiddleware };
