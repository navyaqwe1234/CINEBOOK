const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/phone/send-otp', sendPhoneOtp);
router.post('/phone/verify-otp', verifyPhoneOtp);
router.post('/google', googleLogin);
router.post('/google/send-otp', sendGoogleOtp);
router.post('/google/verify-otp', verifyGoogleOtp);
router.post('/forgot-password', forgotPassword);
router.post('/forgot-password/send-otp', sendForgotPasswordOtp);
router.post('/forgot-password/verify-otp', verifyForgotPasswordOtp);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

module.exports = router;
