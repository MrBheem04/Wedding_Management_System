import { Vendor, VendorBooking } from '../models/vendor.model.js';

export const getVendorDashboard = async (req, res, next) => {
  try {
    const vendorProfile = await Vendor.findOne({ ownerId: req.user.id });
    let bookings = [];

    if (vendorProfile) {
      bookings = await VendorBooking.find({ vendorId: vendorProfile._id })
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ status: 'success', vendor: vendorProfile, bookings });
  } catch (error) {
    next(error);
  }
};

export const setupProfile = async (req, res, next) => {
  try {
    const { name, category, price, contactNumber, email, description, portfolio } = req.body;
    
    const existingProfile = await Vendor.findOne({ ownerId: req.user.id });
    if (existingProfile) {
      return res.status(400).json({ message: 'You have already set up your vendor profile.' });
    }

    let imageName = '';
    if (req.file) {
      imageName = req.file.filename;
    }

    const vendor = await Vendor.create({
      ownerId: req.user.id,
      name,
      category,
      price: parseFloat(price),
      contactNumber,
      email,
      description,
      portfolio,
      image: imageName,
      isActive: true,
      approved: false // requires admin approval
    });

    res.status(201).json({
      status: 'success',
      vendor,
      message: 'Vendor profile setup successful! Awaiting admin approval.'
    });
  } catch (error) {
    next(error);
  }
};
