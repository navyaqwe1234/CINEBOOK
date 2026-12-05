const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true,
    },
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: [true, 'Please add show start time e.g. 10:30 AM'],
    },
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX', '4DX'],
      default: '2D',
    },
    language: {
      type: String,
      required: true,
      default: 'English',
    },
    ticketPrices: {
      VIP: { type: Number, default: 450 },
      Premium: { type: Number, default: 320 },
      Gold: { type: Number, default: 250 },
      Silver: { type: Number, default: 180 },
    },
    bookedSeats: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: ['Active', 'Cancelled', 'Completed'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Show', showSchema);
