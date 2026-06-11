import User from '../models/user.model.js';
import { Hall } from '../models/hall.model.js';
import { Booking } from '../models/booking.model.js';
import { Catering } from '../models/catering.model.js';
import { Decoration } from '../models/decoration.model.js';
import { Vendor } from '../models/vendor.model.js';
import Notification from '../models/notification.model.js';
import mongoose from 'mongoose';

export const getDashboardStats = async (req, res, next) => {
  try {
    const customerCount = await User.countDocuments({ role: 'customer' });
    const ownerCount = await User.countDocuments({ role: 'owner' });
    const hallCount = await Hall.countDocuments();
    const bookingCount = await Booking.countDocuments();

    const stats = {
      customers: customerCount,
      owners: ownerCount,
      halls: hallCount,
      bookings: bookingCount
    };

    const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).limit(10).select('-password');
    const owners = await User.find({ role: 'owner' }).sort({ createdAt: -1 }).limit(10).select('-password');
    const bookings = await Booking.find().populate('userId', 'name email').populate('hallId', 'name').sort({ createdAt: -1 }).limit(10);
    
    const pendingHalls = await Hall.find({ approved: false }).populate('ownerId', 'name email').sort({ createdAt: -1 }).limit(5);
    const pendingVendors = await Vendor.find({ approved: false }).populate('ownerId', 'name email').sort({ createdAt: -1 }).limit(5);

    // Aggregate Bookings by Hall
    const hallBookingCounts = await Booking.aggregate([
      { $group: { _id: '$hallId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'halls', localField: '_id', foreignField: '_id', as: 'hall' } },
      { $unwind: '$hall' },
      { $project: { name: '$hall.name', count: 1 } }
    ]);

    const chartLabels = hallBookingCounts.map(h => h.name);
    const chartData = hallBookingCounts.map(h => h.count);

    // Aggregate Bookings by Catering
    const cateringBookingCounts = await Booking.aggregate([
      { $match: { cateringId: { $ne: null } } },
      { $group: { _id: '$cateringId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'caterings', localField: '_id', foreignField: '_id', as: 'catering' } },
      { $unwind: '$catering' },
      { $project: { name: '$catering.name', count: 1 } }
    ]);

    const cateringChartLabels = cateringBookingCounts.map(c => c.name);
    const cateringChartData = cateringBookingCounts.map(c => c.count);

    // Aggregate Bookings by Decoration
    const decorationBookingCounts = await Booking.aggregate([
      { $match: { decorationId: { $ne: null } } },
      { $group: { _id: '$decorationId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'decorations', localField: '_id', foreignField: '_id', as: 'decoration' } },
      { $unwind: '$decoration' },
      { $project: { name: '$decoration.name', count: 1 } }
    ]);

    const decorationChartLabels = decorationBookingCounts.map(d => d.name);
    const decorationChartData = decorationBookingCounts.map(d => d.count);

    res.status(200).json({
      status: 'success',
      stats,
      customers,
      owners,
      bookings,
      pendingHalls,
      pendingVendors,
      charts: {
        halls: { labels: chartLabels, data: chartData },
        caterings: { labels: cateringChartLabels, data: cateringChartData },
        decorations: { labels: decorationChartLabels, data: decorationChartData }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password');
    res.status(200).json({ status: 'success', customers });
  } catch (error) {
    next(error);
  }
};

export const getHallOwners = async (req, res, next) => {
  try {
    const owners = await User.find({ role: 'owner' }).select('-password');
    res.status(200).json({ status: 'success', owners });
  } catch (error) {
    next(error);
  }
};

export const getPendingHalls = async (req, res, next) => {
  try {
    const pendingHalls = await Hall.find({ approved: false }).populate('ownerId', 'name email');
    res.status(200).json({ status: 'success', halls: pendingHalls });
  } catch (error) {
    next(error);
  }
};

export const approveHall = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hall = await Hall.findById(id);
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }
    
    hall.approved = true;
    await hall.save();

    await Notification.create({
      userId: hall.ownerId,
      message: `Your hall '${hall.name}' has been approved by the admin and is now visible to customers!`,
      link: '/owner/my-halls'
    });

    res.status(200).json({ status: 'success', message: `Hall '${hall.name}' approved successfully.` });
  } catch (error) {
    next(error);
  }
};

export const rejectHall = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hall = await Hall.findByIdAndDelete(id);
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    res.status(200).json({ status: 'success', message: 'Hall rejected and deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const getHalls = async (req, res, next) => {
  try {
    const halls = await Hall.find().populate('ownerId', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', halls });
  } catch (error) {
    next(error);
  }
};

export const toggleHallStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hall = await Hall.findById(id);
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    hall.approved = !hall.approved;
    await hall.save();

    const status = hall.approved ? 'approved' : 'revoked';
    res.status(200).json({ status: 'success', message: `Hall '${hall.name}' status has been ${status}.` });
  } catch (error) {
    next(error);
  }
};

export const deleteHall = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hall = await Hall.findByIdAndDelete(id);
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    res.status(200).json({ status: 'success', message: `Hall '${hall.name}' has been permanently deleted.` });
  } catch (error) {
    next(error);
  }
};

export const getVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find().populate('ownerId', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', vendors });
  } catch (error) {
    next(error);
  }
};

export const approveVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findById(id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    vendor.approved = !vendor.approved;
    await vendor.save();

    const status = vendor.approved ? 'approved' : 'revoked';
    
    await Notification.create({
      userId: vendor.ownerId,
      message: `Your vendor profile for '${vendor.name}' has been ${status} by the admin!`,
      link: '/vendor/dashboard'
    });

    res.status(200).json({ status: 'success', message: `Vendor '${vendor.name}' status has been ${status}.` });
  } catch (error) {
    next(error);
  }
};

export const deleteVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findByIdAndDelete(id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.status(200).json({ status: 'success', message: `Vendor '${vendor.name}' has been deleted.` });
  } catch (error) {
    next(error);
  }
};

export const getCaterings = async (req, res, next) => {
  try {
    const caterings = await Catering.find().sort({ price: 1 });
    res.status(200).json({ status: 'success', caterings });
  } catch (error) {
    next(error);
  }
};

export const getDecorations = async (req, res, next) => {
  try {
    const decorations = await Decoration.find();
    res.status(200).json({ status: 'success', decorations });
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('hallId', 'name price')
      .populate('cateringId', 'name price')
      .populate('decorationId', 'name price')
      .sort({ createdAt: -1 });

    const total = bookings.length;
    const confirmed = bookings.filter(b => b.status === 'Confirmed').length;
    const pending = bookings.filter(b => b.status === 'Pending').length;
    const cancelled = bookings.filter(b => b.status === 'Cancelled').length;

    res.status(200).json({
      status: 'success',
      bookings,
      stats: { total, confirmed, pending, cancelled }
    });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req, res, next) => {
  // Aggregate all reviews across models for moderating
  try {
    const { HallReview } = await import('../models/hall.model.js');
    const { CateringReview } = await import('../models/catering.model.js');
    const { DecorationReview } = await import('../models/decoration.model.js');
    const { VendorReview } = await import('../models/vendor.model.js');

    const hallReviews = await HallReview.find().populate('userId', 'name email').populate('hallId', 'name');
    const cateringReviews = await CateringReview.find().populate('userId', 'name email').populate('cateringId', 'name');
    const decorationReviews = await DecorationReview.find().populate('userId', 'name email').populate('decorationId', 'name');
    const vendorReviews = await VendorReview.find().populate('userId', 'name email').populate('vendorId', 'name');

    res.status(200).json({
      status: 'success',
      reviews: {
        halls: hallReviews,
        caterings: cateringReviews,
        decorations: decorationReviews,
        vendors: vendorReviews
      }
    });
  } catch (error) {
    next(error);
  }
};
