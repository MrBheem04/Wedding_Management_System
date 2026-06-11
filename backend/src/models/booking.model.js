import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    hallId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hall',
      required: true
    },
    bookingDate: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Pending'
    },
    cateringId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Catering',
      default: null
    },
    decorationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Decoration',
      default: null
    },
    functionType: {
      type: String,
      default: ''
    },
    hostNames: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      default: 'Online/Card'
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      default: 'Completed'
    }
  },
  {
    timestamps: true
  }
);

export const Payment = mongoose.model('Payment', paymentSchema);
export const Booking = mongoose.model('Booking', bookingSchema);
