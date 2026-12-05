const Booking = require('../models/Booking');
const Show = require('../models/Show');
const Coupon = require('../models/Coupon');
const crypto = require('crypto');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');
const { calculateSeatsBreakdown } = require('../utils/seatPricing');
const { computeCouponDiscount } = require('./couponController');

// @desc    Create new ticket booking & lock seats
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { showId, seats } = req.body;

    if (!showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least 1 seat to book' });
    }

    if (seats.length > 10) {
      return res.status(400).json({ success: false, message: 'Maximum 10 seats allowed per booking' });
    }

    const bookingId = 'CB-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const qrCodeToken = crypto.randomBytes(16).toString('hex');

    if (isMongoConnected()) {
      const show = await Show.findById(showId).populate('movie').populate('theatre');
      if (!show) {
        return res.status(404).json({ success: false, message: 'Selected showtime no longer exists' });
      }

      const alreadyBooked = seats.filter((seat) => show.bookedSeats.includes(seat));
      if (alreadyBooked.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Seat(s) ${alreadyBooked.join(', ')} have already been booked by another user`,
        });
      }

      const { subTotal, seatCategory, convenienceFee, gst } = calculateSeatsBreakdown(seats, show.ticketPrices);
      const grandTotal = subTotal + convenienceFee + gst;

      const booking = await Booking.create({
        bookingId,
        user: req.user._id,
        show: show._id,
        movie: show.movie._id,
        theatre: show.theatre._id,
        seats,
        seatCategory,
        subTotal,
        convenienceFee,
        gst,
        discountAmount: 0,
        grandTotal,
        paymentStatus: 'Pending',
        bookingStatus: 'Pending',
        qrCodeToken,
      });

      show.bookedSeats.push(...seats);
      await show.save();

      const populated = await Booking.findById(booking._id)
        .populate('movie')
        .populate('theatre')
        .populate('show')
        .populate('user', 'name email phone');

      return res.status(201).json({
        success: true,
        message: 'Seats locked! Proceed to payment to confirm your tickets.',
        booking: populated,
      });
    }

    const db = localDb.getStore();
    const show = db.shows.find((s) => localDb.sameId(s._id, showId));
    if (!show) {
      return res.status(404).json({ success: false, message: 'Selected showtime no longer exists' });
    }

    const alreadyBooked = seats.filter((seat) => (show.bookedSeats || []).includes(seat));
    if (alreadyBooked.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Seat(s) ${alreadyBooked.join(', ')} have already been booked by another user`,
      });
    }

    const { subTotal, seatCategory, convenienceFee, gst } = calculateSeatsBreakdown(seats, show.ticketPrices);
    const grandTotal = subTotal + convenienceFee + gst;

    const booking = {
      _id: localDb.newId(),
      bookingId,
      user: req.user._id,
      show: show._id,
      movie: show.movie,
      theatre: show.theatre,
      seats,
      seatCategory,
      subTotal,
      convenienceFee,
      gst,
      couponCode: '',
      discountAmount: 0,
      grandTotal,
      paymentStatus: 'Pending',
      bookingStatus: 'Pending',
      paymentMethod: '',
      paymentDetails: '',
      qrCodeToken,
      createdAt: new Date().toISOString(),
    };

    db.bookings.push(booking);
    show.bookedSeats = [...(show.bookedSeats || []), ...seats];
    localDb.saveStore();

    return res.status(201).json({
      success: true,
      message: 'Seats locked! Proceed to payment to confirm your tickets.',
      booking: localDb.populateBooking(booking),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Apply or remove promo coupon on a pending booking
// @route   POST /api/bookings/:id/apply-coupon
// @access  Private
const applyCouponToBooking = async (req, res) => {
  try {
    const { code } = req.body;
    const normalizedCode = (code || '').toUpperCase().trim();

    if (isMongoConnected()) {
      const booking = await Booking.findById(req.params.id);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

      if (!normalizedCode) {
        booking.couponCode = '';
        booking.discountAmount = 0;
        booking.grandTotal = booking.subTotal + booking.convenienceFee + booking.gst;
        await booking.save();
        const populated = await Booking.findById(booking._id).populate('movie').populate('theatre').populate('show').populate('user', 'name email phone');
        return res.status(200).json({ success: true, message: 'Coupon removed', booking: populated, discountAmount: 0 });
      }

      const coupon = await Coupon.findOne({ code: normalizedCode, isActive: true });
      if (!coupon) return res.status(404).json({ success: false, message: 'Invalid promo coupon code' });

      const result = computeCouponDiscount(coupon, booking.subTotal);
      if (result.error) return res.status(result.status).json({ success: false, message: result.error });

      booking.couponCode = coupon.code;
      booking.discountAmount = result.discountAmount;
      booking.grandTotal = Math.max(1, booking.subTotal + booking.convenienceFee + booking.gst - result.discountAmount);
      await booking.save();

      const populated = await Booking.findById(booking._id).populate('movie').populate('theatre').populate('show').populate('user', 'name email phone');
      return res.status(200).json({
        success: true,
        message: `Coupon '${coupon.code}' applied! You saved ₹${result.discountAmount}`,
        couponCode: coupon.code,
        discountAmount: result.discountAmount,
        booking: populated,
      });
    }

    const db = localDb.getStore();
    const booking = db.bookings.find((b) => localDb.sameId(b._id, req.params.id));
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (!normalizedCode) {
      booking.couponCode = '';
      booking.discountAmount = 0;
      booking.grandTotal = booking.subTotal + booking.convenienceFee + booking.gst;
      localDb.saveStore();
      return res.status(200).json({
        success: true,
        message: 'Coupon removed',
        booking: localDb.populateBooking(booking),
        discountAmount: 0,
      });
    }

    const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalizedCode && c.isActive);
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid promo coupon code' });

    const result = computeCouponDiscount(coupon, booking.subTotal);
    if (result.error) return res.status(result.status).json({ success: false, message: result.error });

    booking.couponCode = coupon.code;
    booking.discountAmount = result.discountAmount;
    booking.grandTotal = Math.max(1, booking.subTotal + booking.convenienceFee + booking.gst - result.discountAmount);
    localDb.saveStore();

    return res.status(200).json({
      success: true,
      message: `Coupon '${coupon.code}' applied! You saved ₹${result.discountAmount}`,
      couponCode: coupon.code,
      discountAmount: result.discountAmount,
      booking: localDb.populateBooking(booking),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    let bookings = [];
    if (isMongoConnected()) {
      bookings = await Booking.find({ user: req.user._id })
        .populate('movie', 'title posterUrl duration rating genre format language')
        .populate('theatre', 'name address location')
        .populate('show', 'date startTime screen format')
        .sort({ createdAt: -1 });
    } else {
      const db = localDb.getStore();
      bookings = db.bookings
        .filter((b) => localDb.sameId(b.user, req.user._id))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((b) => localDb.populateBooking(b));
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    let booking = null;
    if (isMongoConnected()) {
      booking = await Booking.findById(req.params.id)
        .populate('movie')
        .populate('theatre')
        .populate('show')
        .populate('user', 'name email phone');
    } else {
      const db = localDb.getStore();
      const found = db.bookings.find((b) => localDb.sameId(b._id, req.params.id));
      if (found) booking = localDb.populateBooking(found);
    }

    if (booking) {
      res.status(200).json({ success: true, booking });
    } else {
      res.status(404).json({ success: false, message: 'Booking ticket not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const booking = await Booking.findById(req.params.id);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      if (booking.bookingStatus === 'Cancelled') {
        return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
      }

      booking.bookingStatus = 'Cancelled';
      booking.paymentStatus = booking.paymentStatus === 'Paid' ? 'Refunded' : 'Failed';
      await booking.save();

      const show = await Show.findById(booking.show);
      if (show) {
        show.bookedSeats = show.bookedSeats.filter((seat) => !booking.seats.includes(seat));
        await show.save();
      }

      return res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully. Refund initiated.',
        booking,
      });
    }

    const db = localDb.getStore();
    const booking = db.bookings.find((b) => localDb.sameId(b._id, req.params.id));
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    booking.bookingStatus = 'Cancelled';
    booking.paymentStatus = booking.paymentStatus === 'Paid' ? 'Refunded' : 'Failed';

    const show = db.shows.find((s) => localDb.sameId(s._id, booking.show));
    if (show) {
      show.bookedSeats = (show.bookedSeats || []).filter((seat) => !booking.seats.includes(seat));
    }
    localDb.saveStore();

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Refund initiated.',
      booking: localDb.populateBooking(booking),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = async (req, res) => {
  try {
    let bookings = [];
    if (isMongoConnected()) {
      bookings = await Booking.find()
        .populate('user', 'name email')
        .populate('movie', 'title')
        .populate('theatre', 'name')
        .sort({ createdAt: -1 });
    } else {
      const db = localDb.getStore();
      bookings = [...db.bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((b) => localDb.populateBooking(b));
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBooking,
  applyCouponToBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
};
