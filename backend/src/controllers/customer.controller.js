import { Hall, HallReview } from '../models/hall.model.js';
import { Booking, Payment } from '../models/booking.model.js';
import { Catering, CateringReview } from '../models/catering.model.js';
import { Decoration, DecorationReview } from '../models/decoration.model.js';
import { Vendor, VendorReview, VendorBooking } from '../models/vendor.model.js';
import Event from '../models/event.model.js';
import Invitation from '../models/invitation.model.js';
import Notification from '../models/notification.model.js';

export const getHalls = async (req, res, next) => {
  try {
    const { location, min_capacity, max_price } = req.query;
    
    let filter = { approved: true };
    
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (min_capacity) {
      filter.capacity = { $gte: parseInt(min_capacity, 10) };
    }
    if (max_price) {
      filter.price = { $lte: parseFloat(max_price) };
    }

    const halls = await Hall.find(filter).populate('mandalId');
    res.status(200).json({ status: 'success', halls });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const bookings = await Booking.find({ userId: req.user.id })
      .populate('hallId')
      .populate('cateringId')
      .populate('decorationId')
      .sort({ createdAt: -1 });

    const upcoming = bookings.filter(
      b => !['Cancelled', 'Completed'].includes(b.status) && b.bookingDate >= todayStr
    ).length;

    const completed = bookings.filter(b => b.status === 'Confirmed').length;

    let spent = 0;
    let totalCostAll = 0;

    bookings.forEach(b => {
      if (!b.hallId) return;
      const hallPrice = b.hallId.price || 0;
      const cateringPrice = b.cateringId ? (b.cateringId.price || 0) * 200 : 0;
      const decorationPrice = b.decorationId ? b.decorationId.price || 0 : 0;
      const total = hallPrice + cateringPrice + decorationPrice;

      totalCostAll += total;
      if (b.status === 'Confirmed') {
        spent += total;
      }
    });

    const avgPrice = bookings.length > 0 ? totalCostAll / bookings.length : 0;
    const saved = Math.round(avgPrice * 0.10 * completed);

    res.status(200).json({
      status: 'success',
      bookings,
      stats: {
        upcoming,
        completed,
        spent,
        saved
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    const { budget, guest_count, location } = req.body;
    const allHalls = await Hall.find({ approved: true });
    const scoredHalls = [];

    allHalls.forEach(hall => {
      let score = 0;
      if (guest_count && hall.capacity >= parseInt(guest_count, 10)) {
        score += 40;
      }
      if (budget && hall.price <= parseFloat(budget)) {
        score += 30;
      }
      if (location && hall.location.toLowerCase().includes(location.toLowerCase())) {
        score += 30;
      }
      scoredHalls.push({ hall, score });
    });

    scoredHalls.sort((a, b) => b.score - a.score);
    const recommendations = scoredHalls.slice(0, 5).map(item => item.hall);

    res.status(200).json({ status: 'success', halls: recommendations });
  } catch (error) {
    next(error);
  }
};

export const bookVendor = async (req, res, next) => {
  try {
    const { vendorId } = req.params;
    const { bookingDate } = req.body;

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const booking = await VendorBooking.create({
      vendorId,
      userId: req.user.id,
      bookingDate,
      status: 'Confirmed'
    });

    // Notify vendor
    await Notification.create({
      userId: vendor.ownerId,
      message: `New booking request received from ${req.user.name} for ${bookingDate}.`,
      link: '/vendor/dashboard'
    });

    res.status(201).json({ status: 'success', booking, message: 'Vendor booked successfully!' });
  } catch (error) {
    next(error);
  }
};

export const submitReview = async (req, res, next) => {
  try {
    const { entityType, entityId } = req.params;
    const { rating, comment } = req.body;

    let review;
    if (entityType === 'hall') {
      review = await HallReview.create({
        hallId: entityId,
        userId: req.user.id,
        rating,
        comment,
        status: 'Pending'
      });
    } else if (entityType === 'catering') {
      review = await CateringReview.create({
        cateringId: entityId,
        userId: req.user.id,
        rating,
        comment,
        status: 'Pending'
      });
    } else if (entityType === 'decoration') {
      review = await DecorationReview.create({
        decorationId: entityId,
        userId: req.user.id,
        rating,
        comment,
        status: 'Pending'
      });
    } else if (entityType === 'vendor') {
      review = await VendorReview.create({
        vendorId: entityId,
        userId: req.user.id,
        rating,
        comment,
        status: 'Pending'
      });
    } else {
      return res.status(400).json({ message: 'Invalid entity type for review.' });
    }

    res.status(201).json({ status: 'success', review, message: 'Review submitted for approval.' });
  } catch (error) {
    next(error);
  }
};

export const getInvitations = async (req, res, next) => {
  try {
    const invitations = await Invitation.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', invitations });
  } catch (error) {
    next(error);
  }
};

export const createInvitation = async (req, res, next) => {
  try {
    const { templateName, coupleName, eventDate, venue, streamLink } = req.body;

    const invitation = await Invitation.create({
      userId: req.user.id,
      templateName,
      coupleName,
      eventDate,
      venue,
      streamLink
    });

    res.status(201).json({ status: 'success', invitation, message: 'Digital invitation created successfully!' });
  } catch (error) {
    next(error);
  }
};

export const updateInvitation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { coupleName, streamLink } = req.body;

    const invitation = await Invitation.findById(id);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    if (invitation.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (coupleName) invitation.coupleName = coupleName;
    if (streamLink !== undefined) invitation.streamLink = streamLink;

    await invitation.save();
    res.status(200).json({ status: 'success', invitation, message: 'Invitation updated successfully!' });
  } catch (error) {
    next(error);
  }
};

export const deleteInvitation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const invitation = await Invitation.findById(id);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    if (invitation.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await Invitation.findByIdAndDelete(id);
    res.status(200).json({ status: 'success', message: 'Invitation deleted successfully!' });
  } catch (error) {
    next(error);
  }
};
