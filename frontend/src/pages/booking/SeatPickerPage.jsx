import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  toggleSeatSelection,
  createBookingAsync,
  setSelectedShow,
} from '../../redux/slices/bookingSlice';
import { loginUser, registerUser, googleLoginUser } from '../../redux/slices/authSlice';
import api from '../../services/api';
import { FiArrowRight, FiLock, FiX, FiCheck, FiAlertCircle, FiUser } from 'react-icons/fi';

const SEAT_SECTIONS = [
  {
    category: 'VIP',
    label: 'RECLINER VIP',
    rows: ['A'],
    defaultPrice: 450,
    badgeClass: 'text-amber-400',
  },
  {
    category: 'Premium',
    label: 'PRIME EXECUTIVE',
    rows: ['B', 'C', 'D'],
    defaultPrice: 350,
    badgeClass: 'text-emerald-400',
  },
  {
    category: 'Gold',
    label: 'CLASSIC GOLD',
    rows: ['E', 'F'],
    defaultPrice: 250,
    badgeClass: 'text-sky-400',
  },
  {
    category: 'Silver',
    label: 'VALUE SILVER',
    rows: ['G', 'H'],
    defaultPrice: 180,
    badgeClass: 'text-gray-300',
  },
];

const LEFT_COLS = [1, 2, 3, 4, 5];
const RIGHT_COLS = [6, 7, 8, 9, 10];

const SeatPickerPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedShow: show, selectedSeats, loading } = useSelector((state) => state.booking);
  const { isAuthenticated, loading: authLoading, error: authError } = useSelector((state) => state.auth);

  const [fetchingShow, setFetchingShow] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (!show || String(show._id) !== String(id)) {
      loadShowDetails();
    }
  }, [id]);

  const loadShowDetails = async () => {
    try {
      setFetchingShow(true);
      const res = await api.get(`/shows/${id}`);
      if (res.data?.show) {
        dispatch(setSelectedShow(res.data.show));
      } else {
        navigate('/movies');
      }
    } catch (err) {
      navigate('/movies');
    } finally {
      setFetchingShow(false);
    }
  };

  if (fetchingShow || !show) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center text-gray-400 text-xs animate-pulse">
        Loading cinema hall & live seat layout...
      </div>
    );
  }

  const bookedSeats = show.bookedSeats || [];

  const getSectionForRow = (rowChar) =>
    SEAT_SECTIONS.find((sec) => sec.rows.includes(rowChar)) || SEAT_SECTIONS[1];

  const getSeatPrice = (seatCode) => {
    const sec = getSectionForRow(seatCode.charAt(0));
    return Number(show.ticketPrices?.[sec.category] ?? sec.defaultPrice);
  };

  const calculateSubtotal = () =>
    selectedSeats.reduce((sum, seat) => sum + getSeatPrice(seat), 0);

  const createBookingAndGoToPayment = async () => {
    try {
      setBookingError('');
      const result = await dispatch(
        createBookingAsync({
          showId: show._id,
          seats: selectedSeats,
        })
      ).unwrap();

      navigate(`/checkout/${result.booking._id}`);
    } catch (err) {
      setBookingError(err || 'Could not lock seats. Please try again.');
    }
  };

  const handleConfirmSeats = async () => {
    if (selectedSeats.length === 0) {
      setBookingError('Please select at least 1 seat to continue.');
      return;
    }

    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    await createBookingAndGoToPayment();
  };

  const handleQuickDemoLogin = async () => {
    try {
      await dispatch(loginUser({ email: 'demo@cinebook.com', password: 'demo123' })).unwrap();
      setShowAuthModal(false);
      await createBookingAndGoToPayment();
    } catch (err) {
      // error displayed via authError
    }
  };

  const handleModalAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authTab === 'login') {
        await dispatch(loginUser({ email: authForm.email, password: authForm.password })).unwrap();
      } else {
        await dispatch(registerUser(authForm)).unwrap();
      }
      setShowAuthModal(false);
      await createBookingAndGoToPayment();
    } catch (err) {
      // error displayed via authError
    }
  };

  const handleModalGoogleLogin = async () => {
    try {
      await dispatch(
        googleLoginUser({
          email: 'google_demo@cinebook.com',
          name: 'Google User',
          googleId: 'google_123456',
        })
      ).unwrap();
      setShowAuthModal(false);
      await createBookingAndGoToPayment();
    } catch (err) {}
  };

  const renderSeatButton = (rowChar, col) => {
    const seatCode = `${rowChar}${col}`;
    const isBooked = bookedSeats.includes(seatCode);
    const isSelected = selectedSeats.includes(seatCode);

    return (
      <button
        key={seatCode}
        type="button"
        disabled={isBooked}
        title={isBooked ? `${seatCode} - Sold` : `${seatCode} - ₹${getSeatPrice(seatCode)}`}
        onClick={() => {
          setBookingError('');
          dispatch(toggleSeatSelection(seatCode));
        }}
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[10px] font-bold flex items-center justify-center transition-all ${
          isBooked
            ? 'bg-gray-800/80 text-gray-600 cursor-not-allowed border border-gray-700/70'
            : isSelected
            ? 'bg-[#E50914] text-white shadow-lg shadow-red-600/50 border border-red-400 scale-110'
            : 'bg-white/5 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/40 hover:border-emerald-400'
        }`}
      >
        {col}
      </button>
    );
  };

  const subTotal = calculateSubtotal();
  const estConvenience = selectedSeats.length > 0 ? 35 : 0;
  const estGst = Math.round((subTotal + estConvenience) * 0.18);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8 pb-36">
      {/* Header Info */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">{show.movie?.title || 'Movie Show'}</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {show.theatre?.name} • {show.screen?.name || 'Screen 1'} •{' '}
            {new Date(show.date).toLocaleDateString('en-IN', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })}{' '}
            at <span className="text-amber-400 font-bold">{show.startTime}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#E50914]/10 text-[#E50914] border border-[#E50914]/30 text-xs font-bold">
            {show.format || '2D'} • {show.language || 'Hindi'}
          </span>
          <span className="px-3 py-1 rounded-full bg-white/5 text-gray-300 border border-white/10 text-xs font-semibold">
            Max 10 Seats
          </span>
        </div>
      </div>

      {bookingError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{bookingError}</span>
        </div>
      )}

      {/* Seat Grid Layout by BookMyShow Tiers */}
      <div className="glass-card p-6 sm:p-10 rounded-3xl border border-white/10 overflow-x-auto space-y-6">
        {SEAT_SECTIONS.map((section) => {
          const sectionPrice = Number(show.ticketPrices?.[section.category] ?? section.defaultPrice);
          return (
            <div key={section.category} className="space-y-2.5 min-w-[540px]">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 px-2">
                <span className={`text-[11px] font-extrabold uppercase tracking-wider ${section.badgeClass}`}>
                  {section.label}
                </span>
                <span className="text-xs font-bold text-white">₹{sectionPrice}</span>
              </div>

              <div className="space-y-2">
                {section.rows.map((rowChar) => (
                  <div key={rowChar} className="flex items-center justify-center gap-3">
                    <span className="w-6 text-xs font-bold text-gray-400 text-right">{rowChar}</span>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {LEFT_COLS.map((col) => renderSeatButton(rowChar, col))}
                    </div>
                    <div className="w-6 sm:w-10" aria-hidden="true" />
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {RIGHT_COLS.map((col) => renderSeatButton(rowChar, col))}
                    </div>
                    <span className="w-6 text-xs font-bold text-gray-400 text-left">{rowChar}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Screen Representation at Bottom like BookMyShow */}
        <div className="text-center space-y-2 pt-6">
          <div className="w-3/4 mx-auto h-2.5 bg-gradient-to-r from-transparent via-sky-400 to-transparent rounded-full shadow-lg shadow-sky-400/40" />
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
            All Eyes This Way Please • Cinema Screen
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-gray-300 glass-panel p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white/5 border border-emerald-500/40" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-[#E50914] shadow-md shadow-red-600/50" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gray-800 border border-gray-700" />
          <span>Sold</span>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 glass-dropdown border-t border-white/10 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-xs text-gray-400">
                Selected Seats ({selectedSeats.length}):{' '}
                <span className="text-white font-bold">{selectedSeats.join(', ')}</span>
              </p>
              <p className="text-lg font-black text-amber-400">
                ₹{subTotal}{' '}
                <span className="text-[11px] text-gray-400 font-normal">
                  + ₹{estConvenience + estGst} conv. fee & GST = ₹{subTotal + estConvenience + estGst}
                </span>
              </p>
            </div>

            <button
              onClick={handleConfirmSeats}
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-red-600/40 transition-all hover:scale-105 disabled:opacity-50"
            >
              <FiCheck className="w-4 h-4" />
              {loading ? 'Locking Seats...' : `Confirm Seats & Pay ₹${subTotal + estConvenience + estGst}`}
              <FiArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Inline Sign-In Modal so user never loses selected seats */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md glass-dropdown p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div>
              <span className="px-2.5 py-1 rounded-full bg-[#E50914]/10 text-[#E50914] text-[10px] font-bold uppercase border border-[#E50914]/30">
                Almost Done • Seats Reserved: {selectedSeats.join(', ')}
              </span>
              <h2 className="text-xl font-black text-white mt-2">Sign in to Continue to Payment</h2>
              <p className="text-xs text-gray-400">Your M-Ticket & QR pass will be saved to your account</p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={authLoading}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <FiUser className="w-4 h-4" /> 1-Click Demo User Sign In & Proceed to Payment
            </button>

            <button
              type="button"
              onClick={handleModalGoogleLogin}
              disabled={authLoading}
              className="w-full py-2.5 px-4 rounded-2xl bg-white text-gray-900 font-bold text-xs flex items-center justify-center gap-2 hover:bg-gray-100"
            >
              Continue with Google Demo
            </button>

            <div className="flex gap-2 border-b border-white/10 pb-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`px-3 py-1.5 rounded-xl ${
                  authTab === 'login' ? 'bg-[#E50914] text-white' : 'text-gray-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`px-3 py-1.5 rounded-xl ${
                  authTab === 'register' ? 'bg-[#E50914] text-white' : 'text-gray-400'
                }`}
              >
                New Account
              </button>
            </div>

            <form onSubmit={handleModalAuthSubmit} className="space-y-3">
              {authTab === 'register' && (
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email address"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <FiLock className="w-3.5 h-3.5" />
                {authLoading ? 'Signing in...' : authTab === 'login' ? 'Sign In & Pay' : 'Register & Pay'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatPickerPage;
