const Theatre = require('../models/Theatre');
const City = require('../models/City');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

// @desc    Get all theatres with optional city filter
// @route   GET /api/theatres
// @access  Public
const getTheatres = async (req, res) => {
  try {
    const { city } = req.query;
    let theatres = [];

    if (isMongoConnected()) {
      const query = { isActive: true };
      if (city) {
        const cityDoc = await City.findOne({ name: { $regex: city, $options: 'i' } });
        if (cityDoc) query.city = cityDoc._id;
      }
      theatres = await Theatre.find(query).populate('city', 'name state');
    } else {
      const db = localDb.getStore();
      theatres = db.theatres
        .filter((t) => t.isActive !== false)
        .map((t) => ({
          ...t,
          city: db.cities.find((c) => localDb.sameId(c._id, t.city)) || null,
        }));

      if (city) {
        const cityLower = city.toLowerCase();
        theatres = theatres.filter((t) => t.city?.name?.toLowerCase().includes(cityLower));
      }
    }

    res.status(200).json({
      success: true,
      count: theatres.length,
      theatres,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get theatre by ID
// @route   GET /api/theatres/:id
// @access  Public
const getTheatreById = async (req, res) => {
  try {
    let theatre = null;
    if (isMongoConnected()) {
      theatre = await Theatre.findById(req.params.id).populate('city', 'name state');
    } else {
      const db = localDb.getStore();
      const found = db.theatres.find((t) => localDb.sameId(t._id, req.params.id));
      if (found) {
        theatre = {
          ...found,
          city: db.cities.find((c) => localDb.sameId(c._id, found.city)) || null,
        };
      }
    }

    if (theatre) {
      res.status(200).json({ success: true, theatre });
    } else {
      res.status(404).json({ success: false, message: 'Theatre not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new theatre
// @route   POST /api/theatres
// @access  Private/Admin
const createTheatre = async (req, res) => {
  try {
    let theatre;
    if (isMongoConnected()) {
      theatre = await Theatre.create(req.body);
    } else {
      const db = localDb.getStore();
      theatre = { _id: localDb.newId(), isActive: true, ...req.body };
      db.theatres.push(theatre);
      localDb.saveStore();
    }
    res.status(201).json({ success: true, message: 'Theatre added successfully', theatre });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update theatre
// @route   PUT /api/theatres/:id
// @access  Private/Admin
const updateTheatre = async (req, res) => {
  try {
    let theatre = null;
    if (isMongoConnected()) {
      theatre = await Theatre.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } else {
      const db = localDb.getStore();
      const idx = db.theatres.findIndex((t) => localDb.sameId(t._id, req.params.id));
      if (idx !== -1) {
        db.theatres[idx] = { ...db.theatres[idx], ...req.body };
        theatre = db.theatres[idx];
        localDb.saveStore();
      }
    }

    if (theatre) {
      res.status(200).json({ success: true, message: 'Theatre updated', theatre });
    } else {
      res.status(404).json({ success: false, message: 'Theatre not found' });
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete theatre
// @route   DELETE /api/theatres/:id
// @access  Private/Admin
const deleteTheatre = async (req, res) => {
  try {
    let deleted = false;
    if (isMongoConnected()) {
      const theatre = await Theatre.findByIdAndDelete(req.params.id);
      deleted = !!theatre;
    } else {
      const db = localDb.getStore();
      const idx = db.theatres.findIndex((t) => localDb.sameId(t._id, req.params.id));
      if (idx !== -1) {
        db.theatres.splice(idx, 1);
        localDb.saveStore();
        deleted = true;
      }
    }

    if (deleted) {
      res.status(200).json({ success: true, message: 'Theatre deleted' });
    } else {
      res.status(404).json({ success: false, message: 'Theatre not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTheatres,
  getTheatreById,
  createTheatre,
  updateTheatre,
  deleteTheatre,
};
