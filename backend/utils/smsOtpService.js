const path = require('path');
const dotenv = require('dotenv');
const { createPolicyOtp, verifyPolicyOtp, normalizePhoneE164 } = require('./otpPolicy');

const SMS_OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes strict SMS OTP policy
const ENV_PATH = path.join(__dirname, '..', '.env');

const refreshEnv = () => {
  dotenv.config({ path: ENV_PATH, override: true });
};

const hasTwilioConfig = () => {
  refreshEnv();
  const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const token = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const from = (process.env.TWILIO_PHONE_NUMBER || '').trim();
  return (
    Boolean(sid) &&
    Boolean(token) &&
    Boolean(from) &&
    !sid.includes('your_') &&
    !token.includes('your_') &&
    !from.includes('your_')
  );
};

const hasFast2SmsConfig = () => {
  refreshEnv();
  const key = (process.env.FAST2SMS_API_KEY || '').trim();
  return Boolean(key) && !key.includes('your_');
};

const buildSmsBody = (otp, purpose) => {
  const action =
    purpose === 'forgot-password'
      ? 'reset your CineBook password'
      : 'sign in to CineBook';
  const host = (process.env.CLIENT_URL || 'http://localhost:5173')
    .replace(/^https?:\/\//, '')
    .split(':')[0];
  return `Your CineBook OTP to ${action} is ${otp}. Valid for 5 minutes. Do not share it with anyone.\n\n@${host} #${otp}`;
};

const sendViaTwilio = async (toPhone, body) => {
  const sid = process.env.TWILIO_ACCOUNT_SID.trim();
  const token = process.env.TWILIO_AUTH_TOKEN.trim();
  const from = process.env.TWILIO_PHONE_NUMBER.trim();
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;

  const params = new URLSearchParams({ To: toPhone, From: from, Body: body });
  const auth = Buffer.from(`${sid}:${token}`).toString('base64');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Twilio SMS error: ${errText}`);
  }
  return await response.json();
};

const sendViaFast2Sms = async (toPhone, otp) => {
  const digits = toPhone.replace(/^\+91/, '');
  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: process.env.FAST2SMS_API_KEY.trim(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      route: 'otp',
      variables_values: otp,
      numbers: digits,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Fast2SMS error: ${errText}`);
  }
  return await response.json();
};

const issueAndSendSmsOtp = async ({ phone, purpose }) => {
  const e164Phone = normalizePhoneE164(phone);
  if (!e164Phone) {
    const err = new Error('Please enter a valid 10-digit mobile number or E.164 format (e.g. +919876543210)');
    err.statusCode = 400;
    throw err;
  }

  const issued = createPolicyOtp({
    identifier: e164Phone,
    purpose: `sms:${purpose}`,
    ttlMs: SMS_OTP_TTL_MS,
  });

  const smsBody = buildSmsBody(issued.otp, purpose);
  let deliveryMode = 'policy-sandbox';

  if (hasTwilioConfig()) {
    await sendViaTwilio(e164Phone, smsBody);
    deliveryMode = 'twilio-sms';
    console.log(`[SMS OTP - Twilio Sent] To: ${e164Phone}`);
  } else if (hasFast2SmsConfig()) {
    await sendViaFast2Sms(e164Phone, issued.otp);
    deliveryMode = 'fast2sms';
    console.log(`[SMS OTP - Fast2SMS Sent] To: ${e164Phone}`);
  } else {
    console.log(`[SMS OTP - Policy Sandbox] To: ${e164Phone} | OTP: ${issued.otp}`);
  }

  return {
    phone: e164Phone,
    deliveryMode,
    expiresInSeconds: issued.expiresInSeconds,
    resendCooldownSeconds: issued.resendCooldownSeconds,
    maxAttempts: issued.maxAttempts,
    policySummary: '6-digit SHA-256 OTP • 5 min expiry • 45s resend cooldown • Max 5 attempts',
    smsPreview: deliveryMode === 'policy-sandbox' ? smsBody : undefined,
    devOtp: deliveryMode === 'policy-sandbox' ? issued.otp : undefined,
  };
};

const verifySmsOtp = ({ phone, purpose, otp }) => {
  const e164Phone = normalizePhoneE164(phone);
  if (!e164Phone) {
    return { valid: false, message: 'Invalid phone number format' };
  }
  return verifyPolicyOtp({
    identifier: e164Phone,
    purpose: `sms:${purpose}`,
    otp,
  });
};

module.exports = {
  issueAndSendSmsOtp,
  verifySmsOtp,
  normalizePhoneE164,
};
