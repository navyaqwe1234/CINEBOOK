import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import AuthFrame from '../../components/auth/AuthFrame';
import {
  FiMail,
  FiSmartphone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowLeft,
  FiRefreshCw,
  FiExternalLink,
  FiShield,
} from 'react-icons/fi';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [channel, setChannel] = useState('email'); // 'email' | 'sms'
  const [step, setStep] = useState('request'); // 'request' | 'verify' | 'done'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // Android WebOTP auto-fill for SMS recovery
  useEffect(() => {
    if (channel !== 'sms' || step !== 'verify') return;
    if (!('OTPCredential' in window) || !navigator.credentials) return;

    const ac = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((cred) => {
        if (cred?.code) setOtp(cred.code);
      })
      .catch(() => {});

    return () => ac.abort();
  }, [channel, step]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const target = channel === 'sms' ? phone.trim() : email.trim();
    if (!target) return;

    try {
      setLoading(true);
      setStatus({ type: '', message: '' });
      const payload =
        channel === 'sms' ? { phone: target, channel: 'sms' } : { email: target, channel: 'email' };

      const res = await api.post('/auth/forgot-password/send-otp', payload);

      setDeliveryInfo({
        deliveryMode: res.data.deliveryMode,
        previewUrl: res.data.previewUrl,
        devOtp: res.data.devOtp,
        smsPreview: res.data.smsPreview,
        phone: res.data.phone,
      });
      setStep('verify');
      setResendTimer(res.data.resendCooldownSeconds || 45);
      setStatus({ type: 'success', message: res.data.message });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'Passwords do not match' });
      return;
    }
    if (newPassword.length < 6) {
      setStatus({ type: 'error', message: 'New password must be at least 6 characters' });
      return;
    }

    try {
      setLoading(true);
      setStatus({ type: '', message: '' });
      const payload =
        channel === 'sms'
          ? { phone: deliveryInfo?.phone || phone.trim(), channel: 'sms', otp: otp.trim(), newPassword }
          : { email: email.trim(), channel: 'email', otp: otp.trim(), newPassword };

      const res = await api.post('/auth/forgot-password/verify-otp', payload);
      setStatus({ type: 'success', message: res.data.message });
      setStep('done');
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame
      badgeText="OTP PASSWORD RECOVERY"
      title="Reset Password"
      subtitle={
        step === 'request'
          ? 'Verify via Email OTP or Android/iPhone SMS OTP'
          : step === 'verify'
          ? `Enter the 6-digit OTP sent to ${channel === 'sms' ? deliveryInfo?.phone || phone : email}`
          : 'Your CineBook password has been updated'
      }
    >
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 mb-4 transition-colors"
      >
        <FiArrowLeft className="w-3.5 h-3.5" /> Back to Sign in
      </Link>

      {status.message && (
        <div
          className={`mb-4 p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {status.type === 'success' ? (
            <FiCheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          ) : (
            <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      {step === 'verify' && deliveryInfo && (deliveryInfo.deliveryMode === 'policy-sandbox' || deliveryInfo.deliveryMode === 'ethereal') && (
        <div className="mb-4 p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs space-y-1.5">
          <p className="text-cyan-200 font-semibold text-[11px]">
            {channel === 'sms'
              ? 'OTP Policy Sandbox (add Twilio or Fast2SMS key in backend/.env for real Android/iPhone SMS):'
              : 'Email Policy Sandbox (add Gmail SMTP_USER & SMTP_PASS in backend/.env for direct Gmail delivery):'}
          </p>
          {deliveryInfo.devOtp && (
            <p className="text-white font-mono">
              Reset OTP: <strong className="text-cyan-300 text-sm tracking-widest">{deliveryInfo.devOtp}</strong>
            </p>
          )}
          {deliveryInfo.previewUrl && (
            <a
              href={deliveryInfo.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-cyan-300 underline font-semibold"
            >
              Open Delivered OTP Email Preview <FiExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          {/* Channel Switcher: Email OTP vs Android/iPhone SMS OTP */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0d1628] border border-slate-700/80 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setChannel('email');
                setStatus({ type: '', message: '' });
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                channel === 'email' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-400'
              }`}
            >
              <FiMail className="w-3.5 h-3.5" /> Email OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel('sms');
                setStatus({ type: '', message: '' });
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                channel === 'sms' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'text-slate-400'
              }`}
            >
              <FiSmartphone className="w-3.5 h-3.5" /> Phone SMS OTP
            </button>
          </div>

          {channel === 'email' ? (
            <div>
              <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
                REGISTERED EMAIL ADDRESS
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  placeholder="name@cinebook.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm transition-colors placeholder:text-slate-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
                REGISTERED MOBILE (ANDROID / IPHONE)
              </label>
              <div className="relative">
                <FiSmartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="tel"
                  required
                  placeholder="+91 9123456789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm transition-colors placeholder:text-slate-500"
                />
              </div>
            </div>
          )}

          <p className="text-[10px] text-slate-400">
            OTP Policy: 6-digit SHA-256 OTP • 5–10 min TTL • 45s resend cooldown • Max 5 attempts
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] hover:from-[#38bdf8] hover:to-[#0891b2] text-white font-bold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)] transition-all disabled:opacity-50"
          >
            {loading ? 'Sending OTP...' : 'Send Verification OTP'}
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerifyAndReset} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
              6-DIGIT VERIFICATION OTP
            </label>
            <div className="relative">
              <FiShield className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 w-4 h-4" />
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm font-mono tracking-[0.4em] placeholder:tracking-[0.4em]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
              NEW PASSWORD
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#0d1628] text-white pl-10 pr-10 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
              CONFIRM NEW PASSWORD
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] hover:from-[#38bdf8] hover:to-[#0891b2] text-white font-bold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)] transition-all disabled:opacity-50"
          >
            {loading ? 'Verifying & Resetting...' : 'Verify OTP & Reset Password'}
          </button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => {
                setStep('request');
                setStatus({ type: '', message: '' });
              }}
              className="text-slate-400 hover:text-white"
            >
              Change {channel === 'sms' ? 'number' : 'email'}
            </button>
            <button
              type="button"
              disabled={resendTimer > 0 || loading}
              onClick={() => handleSendOtp()}
              className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 disabled:opacity-50"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}

      {step === 'done' && (
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] text-white font-bold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)]"
        >
          Proceed to Sign in
        </button>
      )}
    </AuthFrame>
  );
};

export default ForgotPasswordPage;
