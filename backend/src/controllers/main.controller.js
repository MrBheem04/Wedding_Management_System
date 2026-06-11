import { Hall, HallReview } from '../models/hall.model.js';
import { Booking, Payment } from '../models/booking.model.js';
import { Catering } from '../models/catering.model.js';
import { Decoration } from '../models/decoration.model.js';
import { Vendor } from '../models/vendor.model.js';
import { State, District, Mandal } from '../models/location.model.js';
import Inspiration from '../models/inspiration.model.js';
import Notification from '../models/notification.model.js';
import Event from '../models/event.model.js';
import Invitation from '../models/invitation.model.js';
import User from '../models/user.model.js';

// -------------------------------------------------------------
// PUBLIC LANDING PAGE & SEARCH
// -------------------------------------------------------------
export const getLandingPage = async (req, res, next) => {
  try {
    const halls = await Hall.find({ approved: true }).limit(6);
    const vendors = await Vendor.find({ approved: true }).limit(6);
    const inspirations = await Inspiration.find();
    res.status(200).json({ status: 'success', halls, vendors, inspirations });
  } catch (error) {
    next(error);
  }
};

export const searchHalls = async (req, res, next) => {
  try {
    const { location, max_price, min_capacity, stateId, districtId, mandalId } = req.query;
    let filter = { approved: true };

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (max_price) {
      filter.price = { $lte: parseFloat(max_price) };
    }
    if (min_capacity) {
      filter.capacity = { $gte: parseInt(min_capacity, 10) };
    }
    if (mandalId) {
      filter.mandalId = mandalId;
    } else if (districtId) {
      const mandals = await Mandal.find({ districtId });
      filter.mandalId = { $in: mandals.map(m => m._id) };
    } else if (stateId) {
      const districts = await District.find({ stateId });
      const mandals = await Mandal.find({ districtId: { $in: districts.map(d => d._id) } });
      filter.mandalId = { $in: mandals.map(m => m._id) };
    }

    const halls = await Hall.find(filter).populate('mandalId');
    res.status(200).json({ status: 'success', halls });
  } catch (error) {
    next(error);
  }
};

export const getHallDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hall = await Hall.findById(id).populate('ownerId', 'name email');
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    const reviews = await HallReview.find({ hallId: id, status: 'Approved' }).populate('userId', 'name profileImage');
    const caterings = await Catering.find({ name: { $not: /^Custom Package/ } }).sort({ price: 1 });
    const decorations = await Decoration.find();

    res.status(200).json({ status: 'success', hall, reviews, caterings, decorations });
  } catch (error) {
    next(error);
  }
};

export const getCateringPackages = async (req, res, next) => {
  try {
    const caterings = await Catering.find({ name: { $not: /^Custom Package/ } }).sort({ price: 1 });
    res.status(200).json({ status: 'success', caterings });
  } catch (error) {
    next(error);
  }
};

export const createCustomCatering = async (req, res, next) => {
  try {
    const { custom_price, custom_items } = req.body;
    const priceVal = parseFloat(custom_price || 0);

    let menuType = 'veg';
    const nonVegKeywords = ['Chicken', 'Mutton', 'Fish', 'Prawns', 'Egg', 'Prawn'];
    if (nonVegKeywords.some(keyword => custom_items.toLowerCase().includes(keyword.toLowerCase()))) {
      menuType = 'non-veg';
    }

    const customPkg = await Catering.create({
      name: `Custom Package (₹${priceVal.toFixed(0)}/plate)`,
      menuType,
      price: priceVal,
      description: `Customized menu: ${custom_items}`,
      features: custom_items
    });

    res.status(201).json({
      status: 'success',
      cateringId: customPkg._id,
      message: 'Custom catering package created and selected!'
    });
  } catch (error) {
    next(error);
  }
};

export const getDecorationPackages = async (req, res, next) => {
  try {
    const decorations = await Decoration.find();
    res.status(200).json({ status: 'success', decorations });
  } catch (error) {
    next(error);
  }
};

export const getPublicVendors = async (req, res, next) => {
  try {
    const { category } = req.query;
    let filter = { approved: true };
    if (category) {
      filter.category = category;
    }
    const vendors = await Vendor.find(filter);
    res.status(200).json({ status: 'success', vendors });
  } catch (error) {
    next(error);
  }
};

export const getPublicVendorDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findById(id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    res.status(200).json({ status: 'success', vendor });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// GEOGRAPHY APIS
// -------------------------------------------------------------
export const getStates = async (req, res, next) => {
  try {
    const states = await State.find().sort({ name: 1 });
    res.status(200).json(states);
  } catch (error) {
    next(error);
  }
};

export const getDistricts = async (req, res, next) => {
  try {
    const { stateId } = req.params;
    const districts = await District.find({ stateId }).sort({ name: 1 });
    res.status(200).json(districts);
  } catch (error) {
    next(error);
  }
};

export const getMandals = async (req, res, next) => {
  try {
    const { districtId } = req.params;
    const mandals = await Mandal.find({ districtId }).sort({ name: 1 });
    res.status(200).json(mandals);
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// NOTIFICATIONS (Shared/Protected)
// -------------------------------------------------------------
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const unreadCount = await Notification.countDocuments({ userId: req.user.id, isRead: false });
    res.status(200).json({ status: 'success', notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
    res.status(200).json({ status: 'success', message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notif = await Notification.findById(id);
    if (!notif) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    if (notif.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    notif.isRead = true;
    await notif.save();
    res.status(200).json({ status: 'success', link: notif.link });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// EVENTS timelines (Shared/Protected)
// -------------------------------------------------------------
export const getEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ userId: req.user.id }).sort({ date: 1 });
    const totalGuests = events.reduce((sum, e) => sum + (e.guestCount || 0), 0);
    const totalBudget = events.reduce((sum, e) => sum + (e.budget || 0), 0);
    res.status(200).json({ status: 'success', events, totalGuests, totalBudget });
  } catch (error) {
    next(error);
  }
};

export const addEvent = async (req, res, next) => {
  try {
    const { name, eventType, date, time, location, guestCount, budget, notes } = req.body;
    const event = await Event.create({
      userId: req.user.id,
      name,
      eventType,
      date,
      time,
      location,
      guestCount: parseInt(guestCount || 0, 10),
      budget: parseFloat(budget || 0),
      notes
    });
    res.status(201).json({ status: 'success', event, message: 'Event added successfully!' });
  } catch (error) {
    next(error);
  }
};

export const editEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, eventType, date, time, location, guestCount, budget, notes } = req.body;
    
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (name) event.name = name;
    if (eventType) event.eventType = eventType;
    if (date) event.date = date;
    if (time !== undefined) event.time = time;
    if (location !== undefined) event.location = location;
    if (guestCount !== undefined) event.guestCount = parseInt(guestCount || 0, 10);
    if (budget !== undefined) event.budget = parseFloat(budget || 0);
    if (notes !== undefined) event.notes = notes;

    await event.save();
    res.status(200).json({ status: 'success', event, message: 'Event updated successfully!' });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    await Event.findByIdAndDelete(id);
    res.status(200).json({ status: 'success', message: 'Event deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// PROFILE EDIT (Shared/Protected)
// -------------------------------------------------------------
export const editProfile = async (req, res, next) => {
  try {
    const { name, removeProfileImage } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    
    if (removeProfileImage === 'true' || removeProfileImage === true) {
      user.profileImage = 'default.png';
    } else if (req.file) {
      user.profileImage = req.file.filename;
    }

    await user.save();
    res.status(200).json({
      status: 'success',
      message: 'Profile updated!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// PUBLIC INVITATION VIEWS
// -------------------------------------------------------------
export const getPublicInvitation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const invitation = await Invitation.findById(id).populate('userId', 'name');
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }
    res.status(200).json({ status: 'success', invitation });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------
// BOOKING CORE LOGIC (Shared/Protected)
// -------------------------------------------------------------
export const createBooking = async (req, res, next) => {
  try {
    const { hallId, bookingDate, cateringId, decorationId, functionType, hostNames } = req.body;

    const hall = await Hall.findById(hallId);
    if (!hall) {
      return res.status(404).json({ message: 'Hall not found' });
    }

    // Check conflict
    const conflict = await Booking.findOne({
      hallId,
      bookingDate,
      status: { $in: ['Pending', 'Confirmed'] }
    });

    if (conflict) {
      return res.status(400).json({
        message: `This hall is already booked on ${bookingDate}. Please choose another date.`
      });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      hallId,
      bookingDate,
      status: 'Pending',
      cateringId: cateringId || null,
      decorationId: decorationId || null,
      functionType,
      hostNames
    });

    res.status(201).json({
      status: 'success',
      booking,
      message: 'Booking submitted successfully! Please complete your payment.'
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id)
      .populate('hallId')
      .populate('cateringId')
      .populate('decorationId')
      .populate('userId', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId._id.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Unauthorized access.' });
    }

    let totalAmount = booking.hallId.price;
    if (booking.cateringId) {
      totalAmount += booking.cateringId.price * 200;
    }
    if (booking.decorationId) {
      totalAmount += booking.decorationId.price;
    }

    res.status(200).json({ status: 'success', booking, totalAmount });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized access.' });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.status(200).json({ status: 'success', message: 'Booking cancelled successfully.' });
  } catch (error) {
    next(error);
  }
};

export const processPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, paymentMethod } = req.body;

    const booking = await Booking.findById(id).populate('hallId').populate('cateringId').populate('decorationId');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = 'Confirmed';
    await booking.save();

    await Payment.create({
      bookingId: booking._id,
      amount: parseFloat(amount),
      paymentMethod: paymentMethod || 'Online/Card',
      status: 'Completed'
    });

    // Notify hall owner
    await Notification.create({
      userId: booking.hallId.ownerId,
      message: `Booking confirmed for your hall '${booking.hallId.name}' on date ${booking.bookingDate}.`,
      link: '/owner/dashboard'
    });

    res.status(200).json({ status: 'success', message: 'Payment successful! Your booking is confirmed.' });
  } catch (error) {
    next(error);
  }
};

export const editBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { hallId, bookingDate, cateringId, decorationId, functionType, hostNames } = req.body;

    const booking = await Booking.findById(id).populate('hallId').populate('cateringId').populate('decorationId');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access.' });
    }

    // Check conflict
    const conflict = await Booking.findOne({
      _id: { $ne: id },
      hallId,
      bookingDate,
      status: { $in: ['Pending', 'Confirmed'] }
    });

    if (conflict) {
      return res.status(400).json({
        message: 'The selected hall is already booked on this date. Please choose another date.'
      });
    }

    // Calculate current total
    const curHall = booking.hallId.price || 0;
    const curCat = booking.cateringId ? (booking.cateringId.price || 0) * 200 : 0;
    const curDec = booking.decorationId ? booking.decorationId.price || 0 : 0;
    const currentTotal = curHall + curCat + curDec;

    // Calculate new total
    const targetHall = await Hall.findById(hallId);
    const targetCatering = cateringId ? await Catering.findById(cateringId) : null;
    const targetDecoration = decorationId ? await Decoration.findById(decorationId) : null;

    const newHallPrice = targetHall.price || 0;
    const newCateringPrice = targetCatering ? (targetCatering.price || 0) * 200 : 0;
    const newDecorationPrice = targetDecoration ? targetDecoration.price || 0 : 0;
    const newTotal = newHallPrice + newCateringPrice + newDecorationPrice;

    if (newTotal > currentTotal) {
      // Return additional charge info to client
      const additionalCharge = newTotal - currentTotal;
      return res.status(200).json({
        status: 'payment_required',
        additionalCharge,
        proposedChanges: {
          hallId,
          bookingDate,
          cateringId,
          decorationId,
          functionType,
          hostNames
        },
        message: `Proposed changes require an additional charge of ₹${additionalCharge.toLocaleString()}.`
      });
    } else {
      // Update directly
      booking.hallId = hallId;
      booking.bookingDate = bookingDate;
      booking.cateringId = cateringId || null;
      booking.decorationId = decorationId || null;
      booking.functionType = functionType;
      booking.hostNames = hostNames;
      await booking.save();

      let refundMessage = 'Booking updated successfully!';
      if (newTotal < currentTotal) {
        const refundAmount = currentTotal - newTotal;
        refundMessage = `Booking updated successfully! A refund of ₹${refundAmount.toLocaleString()} will be credited to your account within 2 weeks.`;
      }

      return res.status(200).json({ status: 'success', message: refundMessage });
    }
  } catch (error) {
    next(error);
  }
};

export const processEditBookingPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { proposedChanges, additionalCharge, paymentMethod } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access.' });
    }

    // Apply changes
    booking.hallId = proposedChanges.hallId;
    booking.bookingDate = proposedChanges.bookingDate;
    booking.cateringId = proposedChanges.cateringId || null;
    booking.decorationId = proposedChanges.decorationId || null;
    booking.functionType = proposedChanges.functionType;
    booking.hostNames = proposedChanges.hostNames;
    booking.status = 'Confirmed';
    await booking.save();

    // Log payment
    await Payment.create({
      bookingId: booking._id,
      amount: parseFloat(additionalCharge),
      paymentMethod: paymentMethod || 'Online/Card',
      status: 'Completed'
    });

    res.status(200).json({
      status: 'success',
      message: `Payment of ₹${parseFloat(additionalCharge).toLocaleString()} successful! Booking changes confirmed.`
    });
  } catch (error) {
    next(error);
  }
};

export const getHallBookings = async (req, res, next) => {
  try {
    const { hallId } = req.params;
    const bookings = await Booking.find({
      hallId,
      status: { $in: ['Pending', 'Confirmed'] }
    }, 'bookingDate status functionType hostNames');
    
    res.status(200).json({
      status: 'success',
      bookings
    });
  } catch (error) {
    next(error);
  }
};
