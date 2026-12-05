const nodemailer = require('nodemailer');
const path = require('path');
const dotenv = require('dotenv');
const { createPolicyOtp, verifyPolicyOtp } = require('./otpPolicy');

const EMAIL_OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes email OTP policy
const ENV_PATH = path.join(__dirname, '..', '.env');

let cachedEtherealTransporter = null;

const refreshEnv = () => {
  dotenv.config({ path: ENV_PATH, override: true });
};

const hasRealSmtpConfig = () => {
  refreshEnv();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  return (
    Boolean(user) &&
    Boolean(pass) &&
    !user.includes('your_email') &&
    !pass.includes('your_app_password')
  );
};

const getTransporter = async () => {
  if (hasRealSmtpConfig()) {
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
    return {
      mode: 'smtp',
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user, pass },
      }),
      fromAddress: `"${process.env.FROM_NAME || 'CineBook Security'}" <${user}>`,
    };
  }

  if (!cachedEtherealTransporter) {
    const testAccount = await nodemailer.createTestAccount();
    cachedEtherealTransporter = {
      mode: 'ethereal',
      transporter: nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      }),
      fromAddress: `"CineBook Security" <${testAccount.user}>`,
    };
  }

  return cachedEtherealTransporter;
};

const buildOtpEmailHtml = ({ otp, purpose, recipientName }) => {
  const title =
    purpose === 'google-login'
      ? 'Google Sign-In Verification Code'
      : 'Password Reset Verification Code';
  const subtitle =
    purpose === 'google-login'
      ? 'Use the 6-digit verification code below to complete your Google Sign-In to CineBook.'
      : 'Use the 6-digit verification code below to reset your CineBook account password.';

  return `
    <div style="font-family: Arial, sans-serif; background: #060b16; color: #e2e8f0; padding: 32px; border-radius: 16px; max-width: 520px; margin: 0 auto; border: 1px solid #164e63;">
      <div style="text-align: center; margin-bottom: 24px;">
        <span style="display: inline-block; padding: 6px 14px; border-radius: 999px; background: rgba(34,211,238,0.12); color: #22d3ee; font-size: 11px; font-weight: bold; letter-spacing: 2px;">CINEBOOK SECURITY</span>
        <h2 style="color: #ffffff; margin: 14px 0 6px;">${title}</h2>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">Hello ${recipientName || 'CineBook Member'},</p>
      </div>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">${subtitle}</p>
      <div style="margin: 24px 0; padding: 20px; text-align: center; background: #0d1628; border-radius: 12px; border: 1px solid rgba(34,211,238,0.35);">
        <div style="font-size: 11px; color: #94a3b8; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 8px;">Your 6-Digit OTP</div>
        <div style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #22d3ee;">${otp}</div>
      </div>
      <p style="color: #94a3b8; font-size: 12px; line-height: 1.5;">
        OTP Policy: Valid for <strong>10 minutes</strong>, single-use, max 5 failed attempts. Never share this code.
      </p>
    </div>
  `;
};

const issueAndSendOtp = async ({ email, purpose, recipientName }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const realSmtp = hasRealSmtpConfig();

  const issued = createPolicyOtp({
    identifier: normalizedEmail,
    purpose,
    ttlMs: EMAIL_OTP_TTL_MS,
  });

  let deliveryMode = 'policy-sandbox';
  let previewUrl = null;

  const subject =
    purpose === 'google-login'
      ? `${issued.otp} is your CineBook Google Sign-In OTP`
      : `${issued.otp} is your CineBook Password Reset OTP`;

  if (realSmtp) {
    const { transporter, fromAddress } = await getTransporter();
    await transporter.sendMail({
      from: fromAddress,
      to: normalizedEmail,
      subject,
      html: buildOtpEmailHtml({ otp: issued.otp, purpose, recipientName }),
    });
    deliveryMode = 'smtp';
    console.log(`[OTP Email - Gmail/SMTP Sent] To: ${normalizedEmail}`);
  } else {
    try {
      const { mode, transporter, fromAddress } = await getTransporter();
      const info = await transporter.sendMail({
        from: fromAddress,
        to: normalizedEmail,
        subject,
        html: buildOtpEmailHtml({ otp: issued.otp, purpose, recipientName }),
      });
      deliveryMode = mode;
      if (mode === 'ethereal') {
        previewUrl = nodemailer.getTestMessageUrl(info) || null;
      }
    } catch (mailErr) {
      console.warn(`[OTP Email Policy Sandbox] ${normalizedEmail} | OTP: ${issued.otp} (${mailErr.message})`);
    }
  }

  return {
    deliveryMode,
    previewUrl,
    expiresInSeconds: issued.expiresInSeconds,
    resendCooldownSeconds: issued.resendCooldownSeconds,
    maxAttempts: issued.maxAttempts,
    policySummary: '6-digit SHA-256 OTP • 10 min expiry • 45s resend cooldown • Max 5 attempts',
    devOtp: deliveryMode === 'smtp' ? undefined : issued.otp,
  };
};

const verifyStoredOtp = ({ email, purpose, otp }) => {
  return verifyPolicyOtp({
    identifier: email,
    purpose,
    otp,
  });
};

module.exports = {
  issueAndSendOtp,
  verifyStoredOtp,
  hasRealSmtpConfig,
};
