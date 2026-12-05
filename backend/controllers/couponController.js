const Coupon = require('../models/Coupon');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');

const computeCouponDiscount = (coupon, bookingAmount) => {
  if (new Date() > new Date(coupon.validTill)) {
    return { error: 'This coupon code has expired', status: 400 };
  }
  if (bookingAmount < coupon.minBookingAmount) {
    return {
      error: `Minimum ticket amount to apply code is ₹${coupon.minBookingAmount}`,
      status: 400,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'Percentage') {
    discountAmount = Math.round((bookingAmount * coupon.discountValue) / 100);
    if (discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  return { discountAmount };
};

// @desc    Get active coupons
// @route   GET /api/coupons
// @access  Public
const getCoupons = async (req, res) => {
  try {
    let coupons = [];
    if (isMongoConnected()) {
      coupons = await Coupon.find({ isActive: true });
    } else {
      const db = localDb.getStore();
      coupons = db.coupons.filter((c) => c.isActive);
    }
    res.status(200).json({ success: true, count: coupons.length, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Validate & Apply Coupon Code
// @route   POST /api/coupons/apply
// @access  Public
const applyCoupon = async (req, res) => {
  try {
    const { code, bookingAmount } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code' });
    }

    const normalizedCode = code.toUpperCase().trim();
    let coupon = null;

    if (isMongoConnected()) {
      coupon = await Coupon.findOne({ code: normalizedCode, isActive: true });
    } else {
      const db = localDb.getStore();
      coupon = db.coupons.find((c) => c.code.toUpperCase() === normalizedCode && c.isActive);
    }

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid promo coupon code' });
    }

    const result = computeCouponDiscount(coupon, Number(bookingAmount || 0));
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    res.status(200).json({
      success: true,
      message: `Coupon '${coupon.code}' applied successfully! Saved ₹${result.discountAmount}`,
      couponCode: coupon.code,
      discountAmount: result.discountAmount,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCoupons, applyCoupon, computeCouponDiscount };
