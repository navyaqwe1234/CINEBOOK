import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthMessages } from '../../redux/slices/authSlice';
import AuthFrame from '../../components/auth/AuthFrame';
import { FiUser, FiMail, FiLock, FiPhone, FiAlertCircle } from 'react-icons/fi';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
    return () => {
      dispatch(clearAuthMessages());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setValidationError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }

    dispatch(
      registerUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      })
    );
  };

  return (
    <AuthFrame
      badgeText="CINEBOOK REGISTRATION"
      title="Create Account"
      subtitle="Join CineBook to book movie tickets across India"
    >
      {(error || validationError) && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2.5">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{validationError || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
            FULL NAME
          </label>
          <div className="relative">
            <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              name="name"
              required
              placeholder="Vikas A"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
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
              className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
            MOBILE NUMBER (FOR SMS OTP)
          </label>
          <div className="relative">
            <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="tel"
              name="phone"
              placeholder="+91 9876543210"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-[#0d1628] text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
              PASSWORD
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-[#0d1628] text-white pl-9 pr-3 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 mb-1">
              CONFIRM
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
              <input
                type="password"
                name="confirmPassword"
                required
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full bg-[#0d1628] text-white pl-9 pr-3 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-400 text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#22d3ee] to-[#06b6d4] hover:from-[#38bdf8] hover:to-[#0891b2] text-white font-bold text-sm shadow-[0_0_25px_rgba(34,211,238,0.35)] transition-all disabled:opacity-50 mt-2"
        >
          {loading ? 'Creating Account...' : 'Sign up'}
        </button>
      </form>

      <p className="text-center text-xs text-slate-400 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="text-cyan-400 font-semibold hover:text-cyan-300">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
};

export default RegisterPage;
