const User = require('../models/User');
const Movie = require('../models/Movie');
const Theatre = require('../models/Theatre');
const Booking = require('../models/Booking');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

// @desc    Get admin dashboard stats & analytics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const totalUsers = await User.countDocuments();
      const totalMovies = await Movie.countDocuments();
      const totalTheatres = await Theatre.countDocuments();
      const totalBookings = await Booking.countDocuments();

      const bookings = await Booking.find({ paymentStatus: 'Paid' });
      const totalRevenue = bookings.reduce((acc, item) => item.grandTotal + acc, 0);

      const recentBookings = await Booking.find()
        .populate('user', 'name email')
        .populate('movie', 'title')
        .sort({ createdAt: -1 })
        .limit(5);

      return res.status(200).json({
        success: true,
        stats: {
          totalUsers,
          totalMovies,
          totalTheatres,
          totalBookings,
          totalRevenue,
        },
        recentBookings,
      });
    }

    const db = localDb.getStore();
    const paidBookings = db.bookings.filter((b) => b.paymentStatus === 'Paid');
    const totalRevenue = paidBookings.reduce((acc, item) => acc + (item.grandTotal || 0), 0);
    const recentBookings = [...db.bookings]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((b) => localDb.populateBooking(b));

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: db.users.length,
        totalMovies: db.movies.length,
        totalTheatres: db.theatres.length,
        totalBookings: db.bookings.length,
        totalRevenue,
      },
      recentBookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAdminStats };
