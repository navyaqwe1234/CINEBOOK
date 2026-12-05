const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a movie title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a movie description'],
    },
    genre: [
      {
        type: String,
        required: true,
      },
    ],
    language: [
      {
        type: String,
        required: true,
      },
    ],
    format: [
      {
        type: String,
        enum: ['2D', '3D', 'IMAX', '4DX'],
        default: ['2D'],
      },
    ],
    duration: {
      type: Number,
      required: [true, 'Please add movie duration in minutes'],
    },
    rating: {
      type: String,
      enum: ['U', 'UA', 'A', 'R'],
      default: 'UA',
    },
    releaseDate: {
      type: Date,
      required: [true, 'Please add release date'],
    },
    posterUrl: {
      type: String,
      required: [true, 'Please add a poster URL'],
    },
    bannerUrl: {
      type: String,
      required: [true, 'Please add a banner URL'],
    },
    trailerUrl: {
      type: String,
      default: '',
    },
    director: {
      type: String,
      required: [true, 'Please add director name'],
    },
    cast: [
      {
        name: String,
        role: String,
        image: String,
      },
    ],
    crew: [
      {
        name: String,
        role: String,
      },
    ],
    isTrending: {
      type: Boolean,
      default: false,
    },
    isNowShowing: {
      type: Boolean,
      default: true,
    },
    isUpcoming: {
      type: Boolean,
      default: false,
    },
    performanceTier: {
      type: String,
      enum: ['mega', 'blockbuster', 'hit', 'moderate', 'upcoming'],
      default: 'hit',
    },
    boxOfficeTag: {
      type: String,
      default: '',
    },
    avgRating: {
      type: Number,
      default: 4.5,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot be more than 5'],
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Movie', movieSchema);
