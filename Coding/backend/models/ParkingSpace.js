const mongoose = require('mongoose');

const parkingSpaceSchema = new mongoose.Schema({
  zone: {
    type: String,
    required: true,
    unique: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  reservedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reservationTime: {
    type: Date,
    default: null
  }
});

module.exports = mongoose.model('ParkingSpace', parkingSpaceSchema);