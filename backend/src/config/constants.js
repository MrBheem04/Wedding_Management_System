import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

export const PORT = process.env.PORT || 5001;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartwedding';
export const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'superrefreshsecretkey';

export const MAIL_SETTINGS = {
  server: process.env.MAIL_SERVER || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT || '587', 10),
  useTls: process.env.MAIL_USE_TLS === 'true',
  username: process.env.MAIL_USERNAME || '',
  password: process.env.MAIL_PASSWORD || '',
  defaultSender: process.env.MAIL_DEFAULT_SENDER || 'hellosmartwedding@gmail.com'
};

export const OTP_DEBUG_MODE = process.env.OTP_DEBUG_MODE === 'true';
export const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
export const UPLOAD_DIR = 'uploads';
