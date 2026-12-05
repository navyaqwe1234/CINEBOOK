const Show = require('../models/Show');
const Theatre = require('../models/Theatre');
const City = require('../models/City');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

// @desc    Get showtimes based on movie, city, theatre, or date
// @route   GET /api/shows
// @access  Public
const getShows = async (req, res) => {
  try {
    const { movie, theatre, city, date } = req.query;
    let shows = [];

    if (isMongoConnected()) {
      const query = { status: 'Active' };
      if (movie) query.movie = movie;
      if (theatre) query.theatre = theatre;

      if (city) {
        const cityDoc = await City.findOne({ name: { $regex: city, $options: 'i' } });
        if (cityDoc) {
          const cityTheatres = await Theatre.find({ city: cityDoc._id }).select('_id');
          query.theatre = { $in: cityTheatres.map((t) => t._id) };
        }
      }

      if (date) {
        const searchDate = new Date(date);
        const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
        query.date = { $gte: startOfDay, $lte: endOfDay };
      }

      shows = await Show.find(query)
        .populate('movie', 'title duration rating genre posterUrl format language')
        .populate('theatre', 'name address location facilities city')
        .populate('screen', 'name soundType projectionType totalSeats totalRows totalCols')
        .sort({ startTime: 1 });
    } else {
      const db = localDb.getStore();
      let filtered = db.shows.filter((s) => s.status === 'Active');

      if (movie) {
        filtered = filtered.filter((s) => localDb.sameId(s.movie, movie));
      }
      if (theatre) {
        filtered = filtered.filter((s) => localDb.sameId(s.theatre, theatre));
      }
      if (city) {
        const cityLower = city.toLowerCase();
        const matchingCityIds = db.cities
          .filter((c) => c.name.toLowerCase().includes(cityLower))
          .map((c) => String(c._id));
        const matchingTheatreIds = db.theatres
          .filter((t) => matchingCityIds.includes(String(t.city)))
          .map((t) => String(t._id));

        if (matchingTheatreIds.length > 0) {
          filtered = filtered.filter((s) => matchingTheatreIds.includes(String(s.theatre)));
        }
      }
      if (date) {
        const targetDate = date.split('T')[0];
        filtered = filtered.filter((s) => String(s.date).split('T')[0] === targetDate);
      }

      shows = filtered.map((s) => localDb.populateShow(s));
    }

    res.status(200).json({
      success: true,
      count: shows.length,
      shows,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single show details by ID (includes booked seats)
// @route   GET /api/shows/:id
// @access  Public
const getShowById = async (req, res) => {
  try {
    let show = null;
    if (isMongoConnected()) {
      show = await Show.findById(req.params.id)
        .populate('movie')
        .populate('theatre')
        .populate('screen');
    } else {
      const db = localDb.getStore();
      const found = db.shows.find((s) => localDb.sameId(s._id, req.params.id));
      if (found) show = localDb.populateShow(found);
    }

    if (show) {
      res.status(200).json({ success: true, show });
    } else {
      res.status(404).json({ success: false, message: 'Showtime not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new showtime
// @route   POST /api/shows
// @access  Private/Admin
const createShow = async (req, res) => {
  try {
    let show;
    if (isMongoConnected()) {
      show = await Show.create(req.body);
    } else {
      const db = localDb.getStore();
      show = {
        _id: localDb.newId(),
        bookedSeats: [],
        status: 'Active',
        ...req.body,
      };
      db.shows.push(show);
      localDb.saveStore();
    }
    res.status(201).json({ success: true, message: 'Showtime added successfully', show });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete showtime
// @route   DELETE /api/shows/:id
// @access  Private/Admin
const deleteShow = async (req, res) => {
  try {
    let deleted = false;
    if (isMongoConnected()) {
      const show = await Show.findByIdAndDelete(req.params.id);
      deleted = !!show;
    } else {
      const db = localDb.getStore();
      const idx = db.shows.findIndex((s) => localDb.sameId(s._id, req.params.id));
      if (idx !== -1) {
        db.shows.splice(idx, 1);
        localDb.saveStore();
        deleted = true;
      }
    }

    if (deleted) {
      res.status(200).json({ success: true, message: 'Showtime deleted' });
    } else {
      res.status(404).json({ success: false, message: 'Showtime not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getShows,
  getShowById,
  createShow,
  deleteShow,
};
