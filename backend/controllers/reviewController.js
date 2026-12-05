const Review = require('../models/Review');
const Movie = require('../models/Movie');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

// @desc    Get reviews for a movie
// @route   GET /api/reviews/movie/:movieId
// @access  Public
const getMovieReviews = async (req, res) => {
  try {
    let reviews = [];
    if (isMongoConnected()) {
      reviews = await Review.find({ movie: req.params.movieId })
        .populate('user', 'name avatar')
        .sort({ createdAt: -1 });
    } else {
      const db = localDb.getStore();
      reviews = db.reviews
        .filter((r) => localDb.sameId(r.movie, req.params.movieId))
        .map((r) => {
          const user = db.users.find((u) => localDb.sameId(u._id, r.user));
          return {
            ...r,
            user: user ? { _id: user._id, name: user.name, avatar: user.avatar } : { name: 'CineBook Reviewer' },
          };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create movie review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { movieId, rating, comment } = req.body;

    if (isMongoConnected()) {
      const alreadyReviewed = await Review.findOne({ movie: movieId, user: req.user._id });
      if (alreadyReviewed) {
        return res.status(400).json({ success: false, message: 'You have already reviewed this movie' });
      }

      const review = await Review.create({
        movie: movieId,
        user: req.user._id,
        rating: Number(rating),
        comment,
      });

      const reviews = await Review.find({ movie: movieId });
      const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

      await Movie.findByIdAndUpdate(movieId, {
        avgRating: Number(avgRating.toFixed(1)),
        numReviews: reviews.length,
      });

      return res.status(201).json({ success: true, message: 'Review added successfully', review });
    }

    const db = localDb.getStore();
    const alreadyReviewed = db.reviews.find(
      (r) => localDb.sameId(r.movie, movieId) && localDb.sameId(r.user, req.user._id)
    );
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this movie' });
    }

    const review = {
      _id: localDb.newId(),
      movie: movieId,
      user: req.user._id,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);

    const movieReviews = db.reviews.filter((r) => localDb.sameId(r.movie, movieId));
    const avgRating = movieReviews.reduce((acc, item) => item.rating + acc, 0) / movieReviews.length;
    const movie = db.movies.find((m) => localDb.sameId(m._id, movieId));
    if (movie) {
      movie.avgRating = Number(avgRating.toFixed(1));
      movie.numReviews = (movie.numReviews || 0) + 1;
    }
    localDb.saveStore();

    return res.status(201).json({ success: true, message: 'Review added successfully', review });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getMovieReviews, createReview };
