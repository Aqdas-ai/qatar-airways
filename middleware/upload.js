const multer = require("multer");
const path = require("path");
const fs = require("fs");

const folder = path.join(__dirname, "../public/uploads");
fs.mkdirSync(folder, { recursive: true });
const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif" };

module.exports = multer({
  storage: multer.diskStorage({
    destination: folder,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${types[file.mimetype]}`)
  }),
  fileFilter: (req, file, cb) => {
    if (types[file.mimetype]) return cb(null, true);
    cb(Object.assign(new Error("Only JPG, PNG, WEBP or AVIF images are allowed."), { status: 400 }));
  },
  limits: { fileSize: 5 * 1024 * 1024 }
});
