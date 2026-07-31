const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const uploadDirectory = path.join(__dirname, '../../public/uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Middleware to resize a single image
const processSingleImage = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const filename = `img-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    const outputPath = path.join(uploadDirectory, filename);

    await sharp(req.file.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .toFormat('webp')
      .webp({ quality: 80 })
      .toFile(outputPath);

    // Attach relative URL path to request body or file object
    req.file.savedPath = `/uploads/${filename}`;
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to resize multiple images
const processMultipleImages = async (req, res, next) => {
  if (!req.files || req.files.length === 0) return next();

  try {
    req.savedImages = [];
    await Promise.all(
      req.files.map(async (file) => {
        const filename = `img-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
        const outputPath = path.join(uploadDirectory, filename);

        await sharp(file.buffer)
          .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
          .toFormat('webp')
          .webp({ quality: 80 })
          .toFile(outputPath);

        req.savedImages.push(`/uploads/${filename}`);
      })
    );
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadSingle: upload.single('image'),
  uploadMultiple: upload.array('images', 8),
  processSingleImage,
  processMultipleImages,
};
