import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { PORT } from './config/constants.js';
import { seedData } from './services/seeder.service.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

// Route Imports
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import customerRoutes from './routes/customer.routes.js';
import ownerRoutes from './routes/owner.routes.js';
import vendorRoutes from './routes/vendor.routes.js';
import mainRoutes from './routes/main.routes.js';

// Resolve __dirname for ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Database connection & Auto seeding
const startApp = async () => {
  await connectDB();
  
  // Seed sample data if database is empty
  await seedData();

  // Middleware
  app.use(helmet({
    crossOriginResourcePolicy: false // Allow loading images from different origins
  }));
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan('dev'));

  // Static folders
  app.use('/public', express.static(path.join(__dirname, '../public')));

  // Routes API
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/customer', customerRoutes);
  app.use('/api/owner', ownerRoutes);
  app.use('/api/vendor', vendorRoutes);
  app.use('/api/main', mainRoutes);

  // Fallbacks
  app.use(notFound);
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Server running in development mode on port ${PORT}`);
  });
};

startApp().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
