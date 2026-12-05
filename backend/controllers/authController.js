const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { isMongoConnected } = require('../config/db');
const localDb = require('../utils/localDb');
const { issueAndSendOtp, verifyStoredOtp } = require('../utils/emailOtpService');
const { issueAndSendSmsOtp, verifySmsOtp, normalizePhoneE164 } = require('../utils/smsOtpService');

const formatSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role || 'user',
  avatar: user.avatar || '/actors/ranbir-kapoor.jpg',
  loyaltyPoints: user.loyaltyPoints ?? 100,
  wishlist: user.wishlist || [],
});

const findUserByEmailAnyDb = async (normalizedEmail) => {
  if (isMongoConnected()) {
    return await User.findOne({ email: normalizedEmail });
  }
  const db = localDb.getStore();
  return db.users.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
};

const findUserByPhoneAnyDb = async (e164Phone) => {
  const digits = e164Phone.replace(/\D/g, '').slice(-10);
  if (isMongoConnected()) {
    return await User.findOne({ phone: { $regex: digits } });
  }
  const db = localDb.getStore();
  return (
    db.users.find((u) => String(u.phone || '').replace(/\D/g, '').slice(-10) === digits) || null
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter all required fields' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isMongoConnected()) {
      const userExists = await User.findOne({ email: normalizedEmail });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists' });
      }

      const user = await User.create({
        name,
        email: normalizedEmail,
        password,
        phone: phone || '',
      });

      const token = generateToken(user._id, user.role);
      return res.status(201).json({
        success: true,
        message: 'Account registered successfully',
        token,
        user: formatSafeUser(user),
      });
    }

    const db = localDb.getStore();
    const userExists = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = {
      _id: localDb.newId(),
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      role: 'user',
      avatar: '/actors/ranbir-kapoor.jpg',
      loyaltyPoints: 100,
      wishlist: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    localDb.saveStore();

    const token = generateToken(newUser._id, newUser.role);
    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: formatSafeUser(newUser),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isMongoConnected()) {
      const user = await User.findOne({ email: normalizedEmail }).select('+password');
      if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id, user.role);
        return res.status(200).json({
          success: true,
          message: 'Login successful',
          token,
          user: formatSafeUser(user),
        });
      }
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const db = localDb.getStore();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (user && (await bcrypt.compare(password, user.password))) {
      const token = generateToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: formatSafeUser(user),
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send 6-digit SMS OTP to Android / Apple iOS mobile phone
// @route   POST /api/auth/phone/send-otp
// @access  Public
const sendPhoneOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    const delivery = await issueAndSendSmsOtp({ phone, purpose: 'phone-login' });

    const isCarrierSms = delivery.deliveryMode !== 'policy-sandbox';
    return res.status(200).json({
      success: true,
      message: isCarrierSms
        ? `6-digit SMS OTP sent to ${delivery.phone}. Check your Android/iPhone messages.`
        : `OTP Policy active: 6-digit mobile OTP issued for ${delivery.phone}.`,
      ...delivery,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Phone SMS OTP and Sign In / Auto-Register
// @route   POST /api/auth/phone/verify-otp
// @access  Public
const verifyPhoneOtp = async (req, res) => {
  try {
    const { phone, otp, name } = req.body;
    const e164Phone = normalizePhoneE164(phone);
    if (!e164Phone) {
      return res.status(400).json({ success: false, message: 'Invalid phone number' });
    }

    const check = verifySmsOtp({ phone: e164Phone, purpose: 'phone-login', otp });
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }

    const digits = e164Phone.replace(/\D/g, '').slice(-10);
    const displayName = name?.trim() || `CineBook User (${digits.slice(-4)})`;
    const placeholderEmail = `mobile_${digits}@cinebook.local`;

    if (isMongoConnected()) {
      let user = await findUserByPhoneAnyDb(e164Phone);
      if (!user) {
        user = await User.create({
          name: displayName,
          email: placeholderEmail,
          phone: e164Phone,
          password: crypto.randomBytes(16).toString('hex'),
          avatar: '/actors/yash.jpg',
        });
      }
      const token = generateToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        message: 'Mobile OTP verified! Signed in successfully.',
        token,
        user: formatSafeUser(user),
      });
    }

    const db = localDb.getStore();
    let user = await findUserByPhoneAnyDb(e164Phone);
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      user = {
        _id: localDb.newId(),
        name: displayName,
        email: placeholderEmail,
        phone: e164Phone,
        password: bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), salt),
        avatar: '/actors/yash.jpg',
        role: 'user',
        loyaltyPoints: 100,
        wishlist: [],
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      localDb.saveStore();
    }

    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Mobile OTP verified! Signed in successfully.',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send 6-digit OTP for Google Sign-In
// @route   POST /api/auth/google/send-otp
// @access  Public
const sendGoogleOtp = async (req, res) => {
  try {
    const { email, name } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please enter a valid Google / Gmail email address' });
    }

    const existing = await findUserByEmailAnyDb(normalizedEmail);
    const displayName = name?.trim() || existing?.name || normalizedEmail.split('@')[0];

    const delivery = await issueAndSendOtp({
      email: normalizedEmail,
      purpose: 'google-login',
      recipientName: displayName,
    });

    return res.status(200).json({
      success: true,
      message:
        delivery.deliveryMode === 'smtp'
          ? `6-digit verification OTP sent to ${normalizedEmail}. Please check your inbox.`
          : `6-digit verification OTP generated for ${normalizedEmail}.`,
      ...delivery,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Google OTP and Sign In / Register User
// @route   POST /api/auth/google/verify-otp
// @access  Public
const verifyGoogleOtp = async (req, res) => {
  try {
    const { email, name, otp, avatar } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    const check = verifyStoredOtp({ email: normalizedEmail, purpose: 'google-login', otp });
    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }

    const displayName = name?.trim() || normalizedEmail.split('@')[0];

    if (isMongoConnected()) {
      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        user = await User.create({
          name: displayName,
          email: normalizedEmail,
          password: crypto.randomBytes(16).toString('hex'),
          avatar: avatar || '/actors/ranbir-kapoor.jpg',
          googleId: 'google_otp_' + crypto.randomBytes(6).toString('hex'),
        });
      }
      const token = generateToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        message: 'Google OTP verified! Signed in successfully.',
        token,
        user: formatSafeUser(user),
      });
    }

    const db = localDb.getStore();
    let user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      user = {
        _id: localDb.newId(),
        name: displayName,
        email: normalizedEmail,
        password: bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), salt),
        avatar: avatar || '/actors/ranbir-kapoor.jpg',
        googleId: 'google_otp_' + crypto.randomBytes(6).toString('hex'),
        phone: '',
        role: 'user',
        loyaltyPoints: 100,
        wishlist: [],
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      localDb.saveStore();
    }

    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Google OTP verified! Signed in successfully.',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Direct Google Sign-In fallback (legacy compatibility)
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const { email, name, googleId, avatar } = req.body;
    const normalizedEmail = (email || 'google_demo@cinebook.com').toLowerCase().trim();

    if (isMongoConnected()) {
      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        user = await User.create({
          name: name || 'Google User',
          email: normalizedEmail,
          password: crypto.randomBytes(16).toString('hex'),
          avatar: avatar || '/actors/ranbir-kapoor.jpg',
          googleId: googleId || 'google_oauth_id',
        });
      }
      const token = generateToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        message: 'Signed in with Google Account',
        token,
        user: formatSafeUser(user),
      });
    }

    const db = localDb.getStore();
    let user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      user = {
        _id: localDb.newId(),
        name: name || 'Google User',
        email: normalizedEmail,
        password: bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), salt),
        avatar: avatar || '/actors/ranbir-kapoor.jpg',
        googleId: googleId || 'google_oauth_id',
        phone: '',
        role: 'user',
        loyaltyPoints: 100,
        wishlist: [],
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      localDb.saveStore();
    }

    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Signed in with Google Account',
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send 6-digit OTP for Forgot Password (Email OR Android/Apple Phone SMS)
// @route   POST /api/auth/forgot-password/send-otp
// @access  Public
const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email, phone, channel } = req.body;
    const useSms = channel === 'sms' || (Boolean(phone) && !email);

    if (useSms) {
      const e164Phone = normalizePhoneE164(phone);
      if (!e164Phone) {
        return res.status(400).json({ success: false, message: 'Please enter a valid mobile number' });
      }
      const user = await findUserByPhoneAnyDb(e164Phone);
      if (!user) {
        return res.status(404).json({ success: false, message: 'No CineBook account found with this mobile number' });
      }

      const delivery = await issueAndSendSmsOtp({ phone: e164Phone, purpose: 'forgot-password' });
      return res.status(200).json({
        success: true,
        message:
          delivery.deliveryMode !== 'policy-sandbox'
            ? `6-digit password reset SMS OTP sent to ${delivery.phone}.`
            : `6-digit password reset SMS OTP issued for ${delivery.phone}.`,
        ...delivery,
      });
    }

    const normalizedEmail = (email || '').toLowerCase().trim();
    if (!normalizedEmail) {
      return res.status(400).json({ success: false, message: 'Please enter your registered email address' });
    }

    const user = await findUserByEmailAnyDb(normalizedEmail);
    if (!user) {
      return res.status(404).json({ success: false, message: 'No CineBook account found with this email address' });
    }

    const delivery = await issueAndSendOtp({
      email: normalizedEmail,
      purpose: 'forgot-password',
      recipientName: user.name,
    });

    return res.status(200).json({
      success: true,
      message:
        delivery.deliveryMode === 'smtp'
          ? `6-digit password reset OTP sent to ${normalizedEmail}. Check your email inbox.`
          : `6-digit password reset OTP generated for ${normalizedEmail}.`,
      ...delivery,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Email or Phone OTP and Reset Password
// @route   POST /api/auth/forgot-password/verify-otp
// @access  Public
const verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, phone, channel, otp, newPassword } = req.body;
    const useSms = channel === 'sms' || (Boolean(phone) && !email);

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    let user = null;
    if (useSms) {
      const e164Phone = normalizePhoneE164(phone);
      const check = verifySmsOtp({ phone: e164Phone, purpose: 'forgot-password', otp });
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
      user = await findUserByPhoneAnyDb(e164Phone);
    } else {
      const normalizedEmail = (email || '').toLowerCase().trim();
      const check = verifyStoredOtp({ email: normalizedEmail, purpose: 'forgot-password', otp });
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
      user = await findUserByEmailAnyDb(normalizedEmail);
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    if (isMongoConnected()) {
      user.password = newPassword;
      await user.save();
    } else {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      localDb.saveStore();
    }

    return res.status(200).json({
      success: true,
      message: 'OTP verified & password reset successfully! You can now sign in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Legacy Forgot Password endpoint (requires OTP)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  return sendForgotPasswordOtp(req, res);
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    let user = null;
    if (isMongoConnected()) {
      user = await User.findById(req.user._id).populate('wishlist');
    } else {
      const db = localDb.getStore();
      user = db.users.find((u) => localDb.sameId(u._id, req.user._id)) || null;
    }

    if (user) {
      res.status(200).json({ success: true, user: formatSafeUser(user) });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      if (req.body.avatar) user.avatar = req.body.avatar;
      if (req.body.password) user.password = req.body.password;
      const updatedUser = await user.save();
      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: formatSafeUser(updatedUser),
      });
    }

    const db = localDb.getStore();
    const user = db.users.find((u) => localDb.sameId(u._id, req.user._id));
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    if (req.body.avatar) user.avatar = req.body.avatar;
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }
    localDb.saveStore();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  sendPhoneOtp,
  verifyPhoneOtp,
  sendGoogleOtp,
  verifyGoogleOtp,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  sendForgotPasswordOtp,
  verifyForgotPasswordOtp,
};
