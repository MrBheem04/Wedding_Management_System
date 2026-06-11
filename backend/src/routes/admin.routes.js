import express from 'express';
import {
  getDashboardStats,
  getCustomers,
  getHallOwners,
  getPendingHalls,
  approveHall,
  rejectHall,
  getHalls,
  toggleHallStatus,
  deleteHall,
  getVendors,
  approveVendor,
  deleteVendor,
  getCaterings,
  getDecorations,
  getBookings,
  getReviews
} from '../controllers/admin.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/customers', getCustomers);
router.get('/owners', getHallOwners);
router.get('/pending-halls', getPendingHalls);
router.post('/approve-hall/:id', approveHall);
router.post('/reject-hall/:id', rejectHall);
router.get('/halls', getHalls);
router.post('/toggle-hall/:id', toggleHallStatus);
router.delete('/hall/:id', deleteHall);
router.get('/vendors', getVendors);
router.post('/approve-vendor/:id', approveVendor);
router.delete('/vendor/:id', deleteVendor);
router.get('/caterings', getCaterings);
router.get('/decorations', getDecorations);
router.get('/bookings', getBookings);
router.get('/reviews', getReviews);

export default router;
