const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads'));
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_FILE_SIZE = Number(process.env.MAX_UPLOAD_MB || 2) * 1024 * 1024;

// Extension comes from the validated MIME type, never from the client's file name
const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${ALLOWED_TYPES[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES[file.mimetype]) {
      return cb(new AppError(400, 'Invalid file type. Only JPEG, PNG and WebP images are allowed.'));
    }
    return cb(null, true);
  },
});

// Checks the first bytes of the saved file so a renamed .exe/.html cannot pass as an image
const SIGNATURES = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/webp': (b) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
};

function verifyImageSignature(req, res, next) {
  if (!req.file) return next();
  fs.open(req.file.path, 'r', (openErr, fd) => {
    if (openErr) return next(openErr);
    const buf = Buffer.alloc(12);
    fs.read(fd, buf, 0, 12, 0, (readErr) => {
      fs.close(fd, () => {});
      if (readErr) return next(readErr);
      const check = SIGNATURES[req.file.mimetype];
      if (!check || !check(buf)) {
        removeFile(req.file.path);
        return next(new AppError(400, 'The uploaded file is not a valid image.'));
      }
      return next();
    });
  });
}

// Accepts an absolute path or a stored "/uploads/<name>" value and deletes it safely.
function removeFile(fileOrStoredPath) {
  if (!fileOrStoredPath) return;
  const name = path.basename(fileOrStoredPath); // strips any directory parts (no traversal)
  const full = path.join(UPLOAD_DIR, name);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return;
  fs.unlink(full, () => {});
}

const toPublicPath = (file) => (file ? `/uploads/${file.filename}` : null);

module.exports = {
  uploadProfilePicture: [upload.single('profile_picture'), verifyImageSignature],
  removeFile,
  toPublicPath,
  UPLOAD_DIR,
};
