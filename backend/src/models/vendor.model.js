import mongoose from 'mongoose';

const vendorReviewSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

const vendorBookingSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    bookingDate: {
      type: String,
      required: true
    },
    status: {
      type: String,
      default: 'Confirmed'
    }
  },
  {
    timestamps: true
  }
);

const vendorSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    image: {
      type: String,
      default: ''
    },
    portfolio: {
      type: String, // Comma separated URLs or description
      default: ''
    },
    averageRating: {
      type: Number,
      default: 0.0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    approved: {
      type: Boolean,
      default: false
    },
    contactNumber: {
      type: String,
      default: ''
    },
    email: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

export const VendorReview = mongoose.model('VendorReview', vendorReviewSchema);
export const VendorBooking = mongoose.model('VendorBooking', vendorBookingSchema);
export const Vendor = mongoose.model('Vendor', vendorSchema);
