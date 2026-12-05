const City = require('../models/City');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

const getCities = async (req, res) => {
  try {
    let cities = [];
    if (isMongoConnected()) {
      cities = await City.find().sort({ name: 1 });
    } else {
      const db = localDb.getStore();
      cities = [...db.cities].sort((a, b) => a.name.localeCompare(b.name));
    }

    res.status(200).json({ success: true, count: cities.length, cities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCity = async (req, res) => {
  try {
    const { name, state, isPopular } = req.body;
    let city;

    if (isMongoConnected()) {
      city = await City.create({ name, state, isPopular: isPopular || false });
    } else {
      const db = localDb.getStore();
      city = { _id: localDb.newId(), name, state, isPopular: isPopular || false };
      db.cities.push(city);
      localDb.saveStore();
    }

    res.status(201).json({ success: true, message: 'City added successfully', city });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getCities, createCity };
