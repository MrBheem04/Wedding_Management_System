import { Hall } from '../models/hall.model.js';
import { Booking } from '../models/booking.model.js';

export const getOwnerDashboard = async (req, res, next) => {
  try {
    const halls = await Hall.find({ ownerId: req.user.id });
    const hallIds = halls.map(h => h._id);

    const bookings = await Booking.find({ hallId: { $in: hallIds } })
      .populate('userId', 'name email')
      .populate('hallId', 'name')
      .populate('cateringId', 'name')
      .populate('decorationId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ status: 'success', halls, bookings });
  } catch (error) {
    next(error);
  }
};

export const addHall = async (req, res, next) => {
  try {
    const { name, price, capacity, description, location, contactNumber, email, mandalId } = req.body;
    let imageName = '';

    if (req.file) {
      imageName = req.file.filename;
    }

    const hall = await Hall.create({
      ownerId: req.user.id,
      name,
      location,
      price: parseFloat(price),
      capacity: parseInt(capacity, 10),
      description,
      image: imageName,
      contactNumber,
      email,
      mandalId: mandalId || null,
      approved: false // requires admin approval
    });

    res.status(201).json({
      status: 'success',
      hall,
      message: 'Hall submitted for admin approval.'
    });
  } catch (error) {
    next(error);
  }
};

export const getMyHalls = async (req, res, next) => {
  try {
    const halls = await Hall.find({ ownerId: req.user.id });
    res.status(200).json({ status: 'success', halls });
  } catch (error) {
    next(error);
  }
};
