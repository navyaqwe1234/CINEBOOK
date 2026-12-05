const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add theatre name'],
      trim: true,
    },
    city: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City',
      required: true,
    },
    address: {
      type: String,
      required: [true, 'Please add theatre address'],
    },
    location: {
      type: String,
      default: '',
    },
    facilities: [
      {
        type: String,
        enum: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos', 'Recliner Seats'],
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Theatre', theatreSchema);
