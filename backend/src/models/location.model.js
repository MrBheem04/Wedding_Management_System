import mongoose from 'mongoose';

// State Schema
const stateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  }
});

// District Schema
const districtSchema = new mongoose.Schema({
  stateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'State',
    required: true
  },
  name: {
    type: String,
    required: true
  }
});

// Mandal Schema
const mandalSchema = new mongoose.Schema({
  districtId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'District',
    required: true
  },
  name: {
    type: String,
    required: true
  }
});

export const State = mongoose.model('State', stateSchema);
export const District = mongoose.model('District', districtSchema);
export const Mandal = mongoose.model('Mandal', mandalSchema);
