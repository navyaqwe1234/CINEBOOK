import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  verifyGoogleOtpUser,
  verifyPhoneOtpUser,
  clearAuthMessages,
} from '../../redux/slices/authSlice';
import api from '../../services/api';
import AuthFrame from '../../components/auth/AuthFrame';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiKey,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
  FiExternalLink,
  FiRefreshCw,
  FiSmartphone,
  FiShield,
} from 'react-icons/fi';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Unified OTP Modal ('google' | 'phone' | null)
  const [otpModalMode, setOtpModalMode] = useState(null);
  const [otpStep, setOtpStep] = useState('input'); // 'input' | 'verify'
  const [identifier, setIdentifier] = useState(''); // email or mobile number
  const [displayName, setDisplayName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpStatus, setOtpStatus] = useState({ type: '', message: '' });
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [otpSending, setOtpSending] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      const target = from === '/login' ? '/' : from;
      navigate(target, { replace: true });
    }
    return () => {
      dispatch(clearAuthMessages());
    };
  }, [isAuthenticated, navigate, from, dispatch]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // Android Chrome WebOTP listener when waiting for Phone SMS OTP
  useEffect(() => {
    if (otpModalMode !== 'phone' || otpStep !== 'verify') return;
    if (!('OTPCredential' in window) || !navigator.credentials) return;

    const ac = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((cred) => {
        if (cred?.code) setOtpCode(cred.code);
      })
      .catch(() => {});

    return () => ac.abort();
  }, [otpModalMode, otpStep]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.email && formData.password) {
      dispatch(loginUser({ email: formData.email, password: formData.password }));
    }
  };

  const openOtpModal = (mode) => {
    setOtpModalMode(mode);
    setOtpStep('input');
    setIdentifier('');
    setDisplayName('');
    setOtpCode('');
    setOtpStatus({ type: '', message: '' });
    setDeliveryInfo(null);
    setResendTimer(0);
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!identifier.trim()) return;

    try {
      setOtpSending(true);
      setOtpStatus({ type: '', message: '' });

      const endpoint =
        otpModalMode === 'phone' ? '/auth/phone/send-otp' : '/auth/google/send-otp';
      const payload =
        otpModalMode === 'phone'
          ? { phone: identifier.trim() }
          : { email: identifier.trim(), name: displayName.trim() };

      const res = await api.post(endpoint, payload);

      setDeliveryInfo({
        deliveryMode: res.data.deliveryMode,
        previewUrl: res.data.previewUrl,
        devOtp: res.data.devOtp,
        policySummary: res.data.policySummary,
        smsPreview: res.data.smsPreview,
        phone: res.data.phone,
      });
      setOtpStep('verify');
      setResendTimer(res.data.resendCooldownSeconds || 45);
      setOtpStatus({ type: 'success', message: res.data.message });
    } catch (err) {
      setOtpStatus({ type: 'error', message: err.message });
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode.trim()) return;

    try {
      setOtpStatus({ type: '', message: '' });
      if (otpModalMode === 'phone') {
        await dispatch(
          verifyPhoneOtpUser({
            phone: deliveryInfo?.phone || identifier.trim(),
            name: displayName.trim(),
            otp: otpCode.trim(),
          })
        ).unwrap();
      } else {
        await dispatch(
          verifyGoogleOtpUser({
            email: identifier.trim(),
            name: displayName.trim(),
            otp: otpCode.trim(),
          })
        ).unwrap();
      }
      setOtpModalMode(null);
    } catch (err) {
      setOtpStatus({ type: 'error', message: err || 'OTP verification failed' });
    }
  };

  const handleQuickFill = (role) => {
    if (role === 'admin') {
      setFormData({ email: 'admin@cinebook.com', password: 'admin123' });
    } else {
      setFormData({ email: 'demo@cinebook.com', password: 'demo123' });
    }
  };

  return (
    <AuthFrame
      badgeText="CINEBOOK MEMBER ACCESS"
      title="CineBook"
      subtitle="Authenticate to access CineBook ticket booking"
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2.5">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Email & Password Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
            EMAIL ADDRESS
          </label>
          <div className="relative">
            <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="email"
              name="email"
              required
              placeholder="name@cinebook.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm transition-colors placeholder:text-slate-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1.5">
            PASSWORD
          </label>
          <div className="relative">
            <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              placeholder="••••••••••••"
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-[#0d1628] text-white pl-10 pr-10 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm transition-colors placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 transition-colors"
            >
              {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex justify-end mt-2">
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <FiKey className="w-3.5 h-3.5" /> Forgot password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] hover:from-[#38bdf8] hover:to-[#0891b2] text-white font-bold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)] transition-all hover:scale-[1.01] disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      {/* OR Divider */}
      <div className="flex items-center my-4 text-slate-500 text-[10px] font-bold uppercase tracking-[0.18em]">
        <div className="flex-1 border-t border-slate-700/70" />
        <span className="px-3">OR</span>
        <div className="flex-1 border-t border-slate-700/70" />
      </div>

      {/* Sign in with Google (OTP) & Mobile OTP (Android / iPhone) */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => openOtpModal('google')}
          className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-lg"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Sign in with Google
        </button>

        <button
          type="button"
          onClick={() => openOtpModal('phone')}
          className="w-full py-2.5 px-4 rounded-xl bg-[#0d1628] hover:bg-[#13203a] text-cyan-300 border border-cyan-500/30 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <FiSmartphone className="w-4 h-4" /> Sign in with Mobile OTP (Android / iPhone)
        </button>
      </div>

      {/* Sign up Footer */}
      <p className="text-center text-xs text-slate-400 mt-5">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-cyan-400 font-semibold hover:text-cyan-300">
          Sign up
        </Link>
      </p>

      {/* Subtle Quick Fill Bar */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
        <span>Quick fill:</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleQuickFill('user')}
            className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Demo User
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill('admin')}
            className="px-2 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 transition-colors"
          >
            Admin
          </button>
        </div>
      </div>

      {/* Unified OTP Verification Modal (Google Email OTP & Android/iPhone SMS OTP) */}
      {otpModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl bg-[#08101f] border border-cyan-500/30 p-6 shadow-[0_0_45px_rgba(6,182,212,0.2)] space-y-4">
            <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-4 h-4 border-t-2 border-l-2 border-cyan-400 rounded-tl-xl" />
            <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-4 h-4 border-t-2 border-r-2 border-cyan-400 rounded-tr-xl" />
            <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-4 h-4 border-b-2 border-l-2 border-cyan-400 rounded-bl-xl" />
            <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-4 h-4 border-b-2 border-r-2 border-cyan-400 rounded-br-xl" />

            <button
              type="button"
              onClick={() => setOtpModalMode(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <FiX className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-bold tracking-wider uppercase text-cyan-300">
                <FiShield className="w-3 h-3" />
                {otpModalMode === 'phone' ? 'ANDROID & APPLE SMS OTP POLICY' : 'GOOGLE OTP AUTHENTICATION'}
              </span>
              <h3 className="text-lg font-extrabold text-white">
                {otpModalMode === 'phone' ? 'Sign in with Phone OTP' : 'Sign in with Google Email'}
              </h3>
              <p className="text-xs text-slate-400">
                {otpStep === 'input'
                  ? otpModalMode === 'phone'
                    ? 'Enter your Android or iPhone mobile number to receive a 6-digit SMS OTP'
                    : 'Enter your Google / Gmail address to receive a 6-digit verification OTP'
                  : `Enter the 6-digit OTP sent to ${deliveryInfo?.phone || identifier}`}
              </p>
            </div>

            {otpStatus.message && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  otpStatus.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}
              >
                {otpStatus.type === 'success' ? (
                  <FiCheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                ) : (
                  <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                )}
                <span>{otpStatus.message}</span>
              </div>
            )}

            {deliveryInfo && (deliveryInfo.deliveryMode === 'policy-sandbox' || deliveryInfo.deliveryMode === 'ethereal') && (
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-xs space-y-1.5">
                <p className="text-cyan-200 font-semibold text-[11px]">
                  {otpModalMode === 'phone'
                    ? 'OTP Policy Sandbox (add Twilio or Fast2SMS key in backend/.env to deliver real SMS to Android & iPhone):'
                    : 'Email Policy Sandbox (add Gmail SMTP_USER & SMTP_PASS in backend/.env for direct Gmail inbox delivery):'}
                </p>
                {deliveryInfo.devOtp && (
                  <p className="text-white font-mono">
                    6-Digit OTP:{' '}
                    <strong className="text-cyan-300 text-sm tracking-widest">{deliveryInfo.devOtp}</strong>
                  </p>
                )}
                {deliveryInfo.smsPreview && (
                  <p className="text-[10px] text-slate-400 font-mono break-all">{deliveryInfo.smsPreview}</p>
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

            {otpStep === 'input' ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
                    {otpModalMode === 'phone' ? 'MOBILE NUMBER (ANDROID / IPHONE)' : 'GOOGLE EMAIL ADDRESS'}
                  </label>
                  <input
                    type={otpModalMode === 'phone' ? 'tel' : 'email'}
                    required
                    placeholder={otpModalMode === 'phone' ? '+91 9876543210' : 'yourname@gmail.com'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-[#0d1628] text-white px-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
                    FULL NAME (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-[#0d1628] text-white px-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  OTP Policy: 6-digit SHA-256 OTP • 5 min TTL • 45s resend cooldown • Max 5 attempts
                </p>
                <button
                  type="submit"
                  disabled={otpSending}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] text-white font-bold text-sm shadow-[0_0_20px_rgba(34,211,238,0.3)] disabled:opacity-50"
                >
                  {otpSending ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
                    ENTER 6-DIGIT OTP (AUTOFILL READY)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    placeholder="••••••"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#0d1628] text-white px-4 py-3 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-center text-lg font-mono tracking-[0.45em] placeholder:tracking-[0.45em]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || otpCode.length < 6}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] text-white font-bold text-sm shadow-[0_0_20px_rgba(34,211,238,0.3)] disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                </button>
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep('input');
                      setOtpStatus({ type: '', message: '' });
                    }}
                    className="text-slate-400 hover:text-white"
                  >
                    Change {otpModalMode === 'phone' ? 'number' : 'email'}
                  </button>
                  <button
                    type="button"
                    disabled={resendTimer > 0 || otpSending}
                    onClick={() => handleSendOtp()}
                    className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 disabled:opacity-50"
                  >
                    <FiRefreshCw className="w-3.5 h-3.5" />
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthFrame>
  );
};

export default LoginPage;
