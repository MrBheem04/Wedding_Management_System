import express from 'express';
import { getVendorDashboard, setupProfile } from '../controllers/vendor.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('vendor'));

router.get('/dashboard', getVendorDashboard);
router.post('/setup-profile', upload.single('image'), setupProfile);

export default router;
