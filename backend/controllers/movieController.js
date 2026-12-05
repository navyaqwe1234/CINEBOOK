const Movie = require('../models/Movie');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

const TIER_RANK = { mega: 0, blockbuster: 1, hit: 2, moderate: 3, upcoming: 4 };

const attachTheatreCounts = (movies, shows) => {
  return movies.map((m) => {
    const theatreIds = new Set(
      shows.filter((s) => localDb.sameId(s.movie, m._id)).map((s) => String(s.theatre))
    );
    return { ...m, theatreCount: theatreIds.size };
  });
};

const filterMovies = (movies, { search, genre, language, format, rating, status }) => {
  let result = [...movies];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.director && m.director.toLowerCase().includes(q)) ||
        (m.cast && m.cast.some((c) => c.name?.toLowerCase().includes(q)))
    );
  }
  if (genre) result = result.filter((m) => (m.genre || []).includes(genre));
  if (language) result = result.filter((m) => (m.language || []).includes(language));
  if (format) result = result.filter((m) => (m.format || []).includes(format));
  if (rating) result = result.filter((m) => m.rating === rating);

  if (status === 'trending') result = result.filter((m) => m.isTrending);
  else if (status === 'now-showing') result = result.filter((m) => m.isNowShowing);
  else if (status === 'upcoming') result = result.filter((m) => m.isUpcoming);

  return result.sort((a, b) => {
    const rankDiff = (TIER_RANK[a.performanceTier] ?? 3) - (TIER_RANK[b.performanceTier] ?? 3);
    if (rankDiff !== 0) return rankDiff;
    return new Date(b.releaseDate) - new Date(a.releaseDate);
  });
};

// @desc    Get all movies with filters & search
// @route   GET /api/movies
// @access  Public
const getMovies = async (req, res) => {
  try {
    const { search, genre, language, format, rating, status } = req.query;

    let movies = [];
    if (isMongoConnected()) {
      const query = {};
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { director: { $regex: search, $options: 'i' } },
        ];
      }
      if (genre) query.genre = { $in: [genre] };
      if (language) query.language = { $in: [language] };
      if (format) query.format = { $in: [format] };
      if (rating) query.rating = rating;

      if (status === 'trending') query.isTrending = true;
      else if (status === 'now-showing') query.isNowShowing = true;
      else if (status === 'upcoming') query.isUpcoming = true;

      movies = await Movie.find(query).sort({ releaseDate: -1 });
    } else {
      const db = localDb.getStore();
      const filtered = filterMovies(db.movies, { search, genre, language, format, rating, status });
      movies = attachTheatreCounts(filtered, db.shows);
    }

    res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single movie by ID
// @route   GET /api/movies/:id
// @access  Public
const getMovieById = async (req, res) => {
  try {
    let movie = null;

    if (isMongoConnected()) {
      movie = await Movie.findById(req.params.id);
    } else {
      const db = localDb.getStore();
      const found = db.movies.find((m) => localDb.sameId(m._id, req.params.id)) || null;
      if (found) {
        const theatreIds = new Set(
          db.shows.filter((s) => localDb.sameId(s.movie, found._id)).map((s) => String(s.theatre))
        );
        movie = { ...found, theatreCount: theatreIds.size };
      }
    }

    if (movie) {
      res.status(200).json({ success: true, movie });
    } else {
      res.status(404).json({ success: false, message: 'Movie not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new movie
// @route   POST /api/movies
// @access  Private/Admin
const createMovie = async (req, res) => {
  try {
    let movie;
    if (isMongoConnected()) {
      movie = await Movie.create(req.body);
    } else {
      const db = localDb.getStore();
      movie = {
        _id: localDb.newId(),
        ...req.body,
        avgRating: req.body.avgRating || 4.6,
        numReviews: 0,
        createdAt: new Date().toISOString(),
      };
      db.movies.unshift(movie);
      localDb.saveStore();
    }

    res.status(201).json({ success: true, message: 'Movie added successfully', movie });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update movie
// @route   PUT /api/movies/:id
// @access  Private/Admin
const updateMovie = async (req, res) => {
  try {
    let movie = null;
    if (isMongoConnected()) {
      movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    } else {
      const db = localDb.getStore();
      const idx = db.movies.findIndex((m) => localDb.sameId(m._id, req.params.id));
      if (idx !== -1) {
        db.movies[idx] = { ...db.movies[idx], ...req.body };
        movie = db.movies[idx];
        localDb.saveStore();
      }
    }

    if (movie) {
      res.status(200).json({ success: true, message: 'Movie updated successfully', movie });
    } else {
      res.status(404).json({ success: false, message: 'Movie not found' });
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete movie
// @route   DELETE /api/movies/:id
// @access  Private/Admin
const deleteMovie = async (req, res) => {
  try {
    let deleted = false;
    if (isMongoConnected()) {
      const movie = await Movie.findByIdAndDelete(req.params.id);
      deleted = !!movie;
    } else {
      const db = localDb.getStore();
      const idx = db.movies.findIndex((m) => localDb.sameId(m._id, req.params.id));
      if (idx !== -1) {
        db.movies.splice(idx, 1);
        localDb.saveStore();
        deleted = true;
      }
    }

    if (deleted) {
      res.status(200).json({ success: true, message: 'Movie deleted successfully' });
    } else {
      res.status(404).json({ success: false, message: 'Movie not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
