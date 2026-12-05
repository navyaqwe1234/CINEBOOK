const crypto = require('crypto');
const localDb = require('./localDb');

const RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds between resends
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15-minute window
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_VERIFY_ATTEMPTS = 5;

const getOtpPepper = () =>
  process.env.OTP_SECRET || process.env.JWT_SECRET || 'cinebook_otp_policy_pepper_2026';

const normalizeIdentifier = (identifier) => String(identifier || '').trim().toLowerCase();

const normalizePhoneE164 = (rawPhone) => {
  const cleaned = String(rawPhone || '').replace(/[\s\-()]/g, '');
  if (!cleaned) return null;
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+${cleaned}`;
  return null;
};

const hashOtp = (identifier, purpose, otp) => {
  return crypto
    .createHmac('sha256', getOtpPepper())
    .update(`${normalizeIdentifier(identifier)}:${purpose}:${String(otp).trim()}`)
    .digest('hex');
};

const checkRateLimitAndCooldown = (identifier, purpose) => {
  const key = normalizeIdentifier(identifier);
  const db = localDb.getStore();
  if (!Array.isArray(db.otps)) db.otps = [];
  if (!Array.isArray(db.otpRateLogs)) db.otpRateLogs = [];

  const now = Date.now();

  // Check active OTP resend cooldown
  const existing = db.otps.find((e) => e.identifier === key && e.purpose === purpose);
  if (existing && now - existing.createdAt < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.createdAt)) / 1000);
    return {
      allowed: false,
      status: 429,
      message: `OTP policy: Please wait ${waitSeconds}s before requesting another OTP.`,
    };
  }

  // Prune old rate logs outside 15-minute window
  db.otpRateLogs = db.otpRateLogs.filter((log) => now - log.timestamp < RATE_WINDOW_MS);
  const recentCount = db.otpRateLogs.filter((log) => log.identifier === key).length;
  if (recentCount >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      status: 429,
      message: 'OTP policy limit reached (max 5 OTPs per 15 minutes). Please try again later.',
    };
  }

  return { allowed: true };
};

const createPolicyOtp = ({ identifier, purpose, ttlMs }) => {
  const key = normalizeIdentifier(identifier);
  const check = checkRateLimitAndCooldown(key, purpose);
  if (!check.allowed) {
    const err = new Error(check.message);
    err.statusCode = check.status;
    throw err;
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = hashOtp(key, purpose, otp);
  const now = Date.now();
  const expiresAt = now + ttlMs;

  const db = localDb.getStore();
  db.otps = db.otps.filter((e) => !(e.identifier === key && e.purpose === purpose));
  db.otps.push({
    identifier: key,
    purpose,
    otpHash,
    expiresAt,
    attempts: 0,
    createdAt: now,
  });

  db.otpRateLogs.push({ identifier: key, purpose, timestamp: now });
  localDb.saveStore();

  return {
    otp,
    expiresAt,
    expiresInSeconds: Math.round(ttlMs / 1000),
    resendCooldownSeconds: Math.round(RESEND_COOLDOWN_MS / 1000),
    maxAttempts: MAX_VERIFY_ATTEMPTS,
  };
};

const verifyPolicyOtp = ({ identifier, purpose, otp }) => {
  const key = normalizeIdentifier(identifier);
  const cleanOtp = String(otp || '').trim();

  if (!key || !/^\d{6}$/.test(cleanOtp)) {
    return { valid: false, message: 'Please enter a valid 6-digit numeric OTP.' };
  }

  const db = localDb.getStore();
  if (!Array.isArray(db.otps)) db.otps = [];

  const idx = db.otps.findIndex((e) => e.identifier === key && e.purpose === purpose);
  if (idx === -1) {
    return { valid: false, message: 'No active OTP found. Please request a new OTP.' };
  }

  const record = db.otps[idx];
  if (Date.now() > record.expiresAt) {
    db.otps.splice(idx, 1);
    localDb.saveStore();
    return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    db.otps.splice(idx, 1);
    localDb.saveStore();
    return { valid: false, message: 'Maximum verification attempts exceeded. Request a new OTP.' };
  }

  const candidateHash = hashOtp(key, purpose, cleanOtp);
  if (candidateHash !== record.otpHash) {
    record.attempts += 1;
    localDb.saveStore();
    const remaining = Math.max(0, MAX_VERIFY_ATTEMPTS - record.attempts);
    return {
      valid: false,
      message:
        remaining > 0
          ? `Invalid OTP. ${remaining} attempt(s) remaining.`
          : 'Invalid OTP. Maximum attempts reached; please request a new OTP.',
    };
  }

  // Single-use: consume OTP immediately
  db.otps.splice(idx, 1);
  localDb.saveStore();
  return { valid: true };
};

module.exports = {
  normalizePhoneE164,
  createPolicyOtp,
  verifyPolicyOtp,
  RESEND_COOLDOWN_MS,
  MAX_VERIFY_ATTEMPTS,
};
