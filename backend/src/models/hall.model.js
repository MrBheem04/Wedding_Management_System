import mongoose from 'mongoose';

const hallReviewSchema = new mongoose.Schema(
  {
    hallId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hall',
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

const hallSchema = new mongoose.Schema(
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
    location: {
      type: String,
      default: 'Mumbai, Maharashtra'
    },
    price: {
      type: Number,
      required: true
    },
    capacity: {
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
    approved: {
      type: Boolean,
      default: false
    },
    averageRating: {
      type: Number,
      default: 0.0
    },
    virtualTourUrl: {
      type: String,
      default: ''
    },
    seatingArrangementImage: {
      type: String,
      default: ''
    },
    contactNumber: {
      type: String,
      default: ''
    },
    email: {
      type: String,
      default: ''
    },
    mandalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mandal',
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const HallReview = mongoose.model('HallReview', hallReviewSchema);
export const Hall = mongoose.model('Hall', hallSchema);
