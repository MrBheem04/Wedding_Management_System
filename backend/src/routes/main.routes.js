import express from 'express';
import {
  getLandingPage,
  searchHalls,
  getHallDetails,
  getHallBookings,
  getCateringPackages,
  createCustomCatering,
  getDecorationPackages,
  getPublicVendors,
  getPublicVendorDetails,
  getStates,
  getDistricts,
  getMandals,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  getEvents,
  addEvent,
  editEvent,
  deleteEvent,
  editProfile,
  getPublicInvitation,
  createBooking,
  getBookingDetails,
  cancelBooking,
  processPayment,
  editBooking,
  processEditBookingPayment
} from '../controllers/main.controller.js';
import { getRecommendations } from '../controllers/customer.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = express.Router();

// Public routes
router.get('/landing', getLandingPage);
router.get('/halls/search', searchHalls);
router.get('/hall/:id', getHallDetails);
router.get('/bookings/hall/:hallId', getHallBookings);
router.get('/catering', getCateringPackages);
router.get('/decoration', getDecorationPackages);
router.get('/vendors', getPublicVendors);
router.get('/vendor/:id', getPublicVendorDetails);
router.get('/states', getStates);
router.get('/districts/:stateId', getDistricts);
router.get('/mandals/:districtId', getMandals);
router.get('/invitation/:id', getPublicInvitation);
router.post('/recommendations', getRecommendations);

// Protected routes (Shared)
router.post('/catering/custom', protect, createCustomCatering);
router.get('/notifications', protect, getNotifications);
router.post('/notifications/read-all', protect, markAllNotificationsRead);
router.post('/notifications/read/:id', protect, markNotificationRead);

router.get('/events', protect, getEvents);
router.post('/events/add', protect, addEvent);
router.put('/events/:id', protect, editEvent);
router.delete('/events/:id', protect, deleteEvent);

router.post('/profile/edit', protect, upload.single('profileImage'), editProfile);

router.post('/booking/create', protect, createBooking);
router.get('/booking/:id', protect, getBookingDetails);
router.post('/booking/:id/cancel', protect, cancelBooking);
router.post('/booking/:id/process-payment', protect, processPayment);
router.put('/booking/:id/edit', protect, editBooking);
router.post('/booking/:id/process-edit-payment', protect, processEditBookingPayment);

export default router;
