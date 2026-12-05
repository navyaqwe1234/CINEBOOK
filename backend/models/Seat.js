const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: true,
    },
    rows: {
      type: Number,
      default: 8,
    },
    cols: {
      type: Number,
      default: 10,
    },
    categories: [
      {
        name: {
          type: String,
          enum: ['VIP', 'Premium', 'Gold', 'Silver', 'Wheelchair', 'Couple'],
          required: true,
        },
        rows: [String], // e.g. ["A", "B"]
        price: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Seat', seatSchema);
