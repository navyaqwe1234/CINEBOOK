const express = require('express');
const router = express.Router();
const { getCities, createCity } = require('../controllers/cityController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getCities).post(protect, admin, createCity);

module.exports = router;
