import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { FALLBACK_POSTER } from '../../utils/media';
import { FiCheckCircle, FiCalendar, FiBookmark, FiArrowRight, FiPrinter, FiFilm } from 'react-icons/fi';
import { IoQrCodeOutline } from 'react-icons/io5';

const BookingSuccessPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/bookings/${bookingId}`);
      setBooking(res.data.booking);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !booking) {
    return (
      <div className="max-w-xl mx-auto p-12 text-center text-gray-400 text-xs animate-pulse">
        Confirming ticket booking...
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-6">
      {/* Success Icon Animation */}
      <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/50 flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30">
        <FiCheckCircle className="w-10 h-10" />
      </div>

      <div className="space-y-1">
        <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Payment Successful • M-Ticket Confirmed
        </span>
        <h1 className="text-3xl font-black text-white pt-2">Ticket Booked Successfully!</h1>
        <p className="text-xs text-gray-400">
          Digital ticket ready for {booking.user?.email || 'your account'} • +25 Loyalty Points earned
        </p>
      </div>

      {/* Digital Ticket Card */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 text-left space-y-4 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-[10px] text-gray-400 uppercase">Booking Reference</span>
            <p className="text-lg font-black text-[#E50914]">{booking.bookingId}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase">
            {booking.bookingStatus}
          </span>
        </div>

        <div className="flex gap-4">
          <img
            src={booking.movie?.posterUrl || FALLBACK_POSTER}
            alt={booking.movie?.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_POSTER;
            }}
            className="w-20 h-28 rounded-2xl object-cover border border-white/10 flex-shrink-0"
          />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">{booking.movie?.title}</h3>
            <p className="text-xs text-gray-400">{booking.theatre?.name}</p>
            <div className="text-xs text-gray-300 space-y-0.5 pt-1">
              <p className="flex items-center gap-1.5">
                <FiCalendar className="text-[#F59E0B]" />{' '}
                {booking.show?.date ? new Date(booking.show.date).toLocaleDateString('en-IN') : 'Today'} at{' '}
                {booking.show?.startTime}
              </p>
              <p className="font-bold text-white">
                Seats: {booking.seats?.join(', ')} ({booking.seatCategory})
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold pt-1">
                Paid ₹{booking.grandTotal} via {booking.paymentDetails || booking.paymentMethod || 'Online Payment'}
              </p>
            </div>
          </div>
        </div>

        {/* Digital QR Code Token */}
        <div className="bg-white p-4 rounded-2xl w-44 h-44 mx-auto flex items-center justify-center border-4 border-[#E50914] text-black text-center shadow-lg">
          <div>
            <IoQrCodeOutline className="w-28 h-28 text-black mx-auto" />
            <span className="text-[9px] font-mono font-bold tracking-widest">{booking.bookingId}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <FiPrinter className="w-4 h-4" /> Print Ticket
        </button>
        <Link
          to="/profile"
          className="flex-1 py-3.5 px-4 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
        >
          <FiBookmark className="w-4 h-4" /> View My Bookings <FiArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/movies"
          className="py-3.5 px-5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <FiFilm className="w-4 h-4" /> Browse Movies
        </Link>
      </div>
    </div>
  );
};

export default BookingSuccessPage;
