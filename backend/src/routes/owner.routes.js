import express from 'express';
import { getOwnerDashboard, addHall, getMyHalls } from '../controllers/owner.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('owner'));

router.get('/dashboard', getOwnerDashboard);
router.post('/add-hall', upload.single('image'), addHall);
router.get('/my-halls', getMyHalls);

export default router;
