import express from 'express';
import {
  getHalls,
  getMyBookings,
  bookVendor,
  submitReview,
  getInvitations,
  createInvitation,
  updateInvitation,
  deleteInvitation
} from '../controllers/customer.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('customer'));

router.get('/halls', getHalls);
router.get('/bookings', getMyBookings);
router.post('/book-vendor/:vendorId', bookVendor);
router.post('/review/:entityType/:entityId', submitReview);
router.get('/invitations', getInvitations);
router.post('/invitations', createInvitation);
router.put('/invitations/:id', updateInvitation);
router.delete('/invitations/:id', deleteInvitation);

export default router;
