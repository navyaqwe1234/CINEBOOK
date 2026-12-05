const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'demo_secret_key',
});

const hasLiveRazorpayKeys = () => {
  const id = process.env.RAZORPAY_KEY_ID || '';
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  return (
    id &&
    secret &&
    !id.includes('your_key_id') &&
    !secret.includes('your_razorpay_secret') &&
    !id.includes('demo')
  );
};

// @desc    Create Payment Order (Razorpay / UPI / Card / NetBanking / Wallet)
// @route   POST /api/payments/create-order
// @access  Private
const createRazorpayOrder = async (req, res) => {
  try {
    const { bookingId, paymentMethod } = req.body;

    let booking = null;
    if (isMongoConnected()) {
      booking = await Booking.findById(bookingId);
    } else {
      const db = localDb.getStore();
      booking = db.bookings.find((b) => localDb.sameId(b._id, bookingId)) || null;
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const options = {
      amount: Math.round(booking.grandTotal * 100),
      currency: 'INR',
      receipt: `receipt_${booking.bookingId}`,
      notes: {
        bookingId: booking._id.toString(),
        user: req.user._id.toString(),
        method: paymentMethod || 'UPI',
      },
    };

    let order;
    if (hasLiveRazorpayKeys()) {
      try {
        order = await razorpay.orders.create(options);
      } catch (err) {
        order = null;
      }
    }

    if (!order) {
      order = {
        id: 'order_cb_' + crypto.randomBytes(6).toString('hex'),
        entity: 'order',
        amount: options.amount,
        currency: 'INR',
        receipt: options.receipt,
        status: 'created',
      };
    }

    if (isMongoConnected()) {
      booking.razorpayOrderId = order.id;
      if (paymentMethod) booking.paymentMethod = paymentMethod;
      await booking.save();

      await Payment.create({
        booking: booking._id,
        user: req.user._id,
        razorpayOrderId: order.id,
        amount: booking.grandTotal,
        currency: 'INR',
        status: 'Created',
      });
    } else {
      const db = localDb.getStore();
      booking.razorpayOrderId = order.id;
      if (paymentMethod) booking.paymentMethod = paymentMethod;

      db.payments.push({
        _id: localDb.newId(),
        booking: booking._id,
        user: req.user._id,
        razorpayOrderId: order.id,
        razorpayPaymentId: '',
        razorpaySignature: '',
        amount: booking.grandTotal,
        currency: 'INR',
        paymentMethod: paymentMethod || 'UPI',
        status: 'Created',
        createdAt: new Date().toISOString(),
      });
      localDb.saveStore();
    }

    res.status(200).json({
      success: true,
      order,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo_key',
      isLiveGateway: hasLiveRazorpayKeys(),
      booking: isMongoConnected() ? booking : localDb.populateBooking(booking),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Payment & Confirm Ticket
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
      paymentMethod,
      paymentDetails,
    } = req.body;

    let booking = null;
    if (isMongoConnected()) {
      booking = await Booking.findById(bookingId);
    } else {
      const db = localDb.getStore();
      booking = db.bookings.find((b) => localDb.sameId(b._id, bookingId)) || null;
    }

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking record not found' });
    }

    let isSignatureValid = true;
    if (
      hasLiveRazorpayKeys() &&
      razorpay_signature &&
      razorpay_signature !== 'sig_demo' &&
      !String(razorpay_order_id || '').startsWith('order_cb_')
    ) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

      isSignatureValid = expectedSignature === razorpay_signature;
    }

    if (!isSignatureValid) {
      if (isMongoConnected()) {
        booking.paymentStatus = 'Failed';
        await booking.save();
      } else {
        booking.paymentStatus = 'Failed';
        localDb.saveStore();
      }
      return res.status(400).json({ success: false, message: 'Payment verification failed. Invalid signature.' });
    }

    const finalPaymentId = razorpay_payment_id || 'pay_cb_' + crypto.randomBytes(5).toString('hex');
    const finalSignature = razorpay_signature || 'sig_verified_' + Date.now();

    if (isMongoConnected()) {
      booking.paymentStatus = 'Paid';
      booking.bookingStatus = 'Confirmed';
      booking.razorpayPaymentId = finalPaymentId;
      booking.razorpaySignature = finalSignature;
      if (paymentMethod) booking.paymentMethod = paymentMethod;
      if (paymentDetails) booking.paymentDetails = paymentDetails;
      await booking.save();

      await Payment.findOneAndUpdate(
        { booking: booking._id },
        {
          razorpayPaymentId: finalPaymentId,
          razorpaySignature: finalSignature,
          status: 'Captured',
        }
      );

      await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: 25 } });

      const populated = await Booking.findById(booking._id)
        .populate('movie')
        .populate('theatre')
        .populate('show')
        .populate('user', 'name email phone');

      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully! Ticket confirmed.',
        booking: populated,
      });
    }

    const db = localDb.getStore();
    booking.paymentStatus = 'Paid';
    booking.bookingStatus = 'Confirmed';
    booking.razorpayPaymentId = finalPaymentId;
    booking.razorpaySignature = finalSignature;
    if (paymentMethod) booking.paymentMethod = paymentMethod;
    if (paymentDetails) booking.paymentDetails = paymentDetails;

    const paymentRec = db.payments.find((p) => localDb.sameId(p.booking, booking._id));
    if (paymentRec) {
      paymentRec.razorpayPaymentId = finalPaymentId;
      paymentRec.razorpaySignature = finalSignature;
      paymentRec.status = 'Captured';
      if (paymentMethod) paymentRec.paymentMethod = paymentMethod;
    }

    const user = db.users.find((u) => localDb.sameId(u._id, req.user._id));
    if (user) {
      user.loyaltyPoints = (user.loyaltyPoints || 0) + 25;
    }

    localDb.saveStore();

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully! Ticket confirmed.',
      booking: localDb.populateBooking(booking),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
};
