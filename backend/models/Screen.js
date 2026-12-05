const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add screen name (e.g. Screen 1 - IMAX)'],
    },
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true,
    },
    soundType: {
      type: String,
      enum: ['Dolby Atmos', 'Dolby 7.1', 'DTS', 'Standard'],
      default: 'Dolby Atmos',
    },
    projectionType: {
      type: String,
      enum: ['IMAX 4K', 'RealD 3D', '4DX', 'Standard 2D'],
      default: 'Standard 2D',
    },
    totalSeats: {
      type: Number,
      default: 80,
    },
    totalRows: {
      type: Number,
      default: 8,
    },
    totalCols: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Screen', screenSchema);
