import mongoose from 'mongoose';

const decorationReviewSchema = new mongoose.Schema(
  {
    decorationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Decoration',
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

const decorationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    subtitle: {
      type: String,
      default: ''
    },
    price: {
      type: Number,
      required: true
    },
    features: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    isPopular: {
      type: Boolean,
      default: false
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

export const DecorationReview = mongoose.model('DecorationReview', decorationReviewSchema);
export const Decoration = mongoose.model('Decoration', decorationSchema);
