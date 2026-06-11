import mongoose from 'mongoose';
import crypto from 'crypto';

const invitationSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => crypto.randomUUID()
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    templateName: {
      type: String,
      required: true,
      default: 'template1'
    },
    coupleName: {
      type: String,
      required: true
    },
    eventDate: {
      type: String,
      required: true
    },
    venue: {
      type: String,
      required: true
    },
    streamLink: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const Invitation = mongoose.model('Invitation', invitationSchema);
export default Invitation;
