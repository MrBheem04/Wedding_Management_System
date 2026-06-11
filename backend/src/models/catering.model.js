import mongoose from 'mongoose';

const cateringReviewSchema = new mongoose.Schema(
  {
    cateringId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Catering',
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

const cateringSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    menuType: {
      type: String,
      enum: ['veg', 'non-veg'],
      default: 'veg'
    },
    price: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    features: {
      type: String, // newline separated text or simple string
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    averageRating: {
      type: Number,
      default: 0.0
    }
  },
  {
    timestamps: true
  }
);

export const CateringReview = mongoose.model('CateringReview', cateringReviewSchema);
export const Catering = mongoose.model('Catering', cateringSchema);
