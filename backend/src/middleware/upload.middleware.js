import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Determine folder based on request field or endpoint
    let folder = 'users';
    if (req.baseUrl.includes('halls') || req.baseUrl.includes('owner')) {
      folder = 'halls';
    } else if (req.baseUrl.includes('vendors') || req.baseUrl.includes('vendor')) {
      folder = 'vendors';
    } else if (req.baseUrl.includes('decorations') || req.baseUrl.includes('decoration')) {
      folder = 'decorations';
    }

    const uploadPath = path.join(__dirname, '../../public/uploads', folder);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter (Optional, e.g., only images)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 16 * 1024 * 1024 } // 16MB
});
