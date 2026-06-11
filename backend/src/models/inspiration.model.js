import mongoose from 'mongoose';

const inspirationSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  }
});

const Inspiration = mongoose.model('Inspiration', inspirationSchema);
export default Inspiration;
