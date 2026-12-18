const path = require('path');
const fs = require('fs');

const multer = require('multer');

const ApiError = require('../utils/ApiError');

// Files are stored on disk under <project>/uploads and served statically
// from /uploads (see app.js).
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

// Accept images only.
function fileFilter(req, file, cb) {
  if (file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }
  return cb(new ApiError(400, 'Only image files are allowed'));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
});

module.exports = upload;
