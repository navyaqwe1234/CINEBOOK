import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMyBookings } from '../../redux/slices/bookingSlice';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { FiUser, FiBookmark, FiAward, FiCalendar, FiMapPin, FiClock, FiCheckCircle, FiXCircle, FiX, FiShield, FiCreditCard } from 'react-icons/fi';
import { IoQrCodeOutline } from 'react-icons/io5';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { myBookings, loading } = useSelector((state) => state.booking);

  const [activeTab, setActiveTab] = useState('bookings');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancelStatus, setCancelStatus] = useState({ id: null, loading: false });

  useEffect(() => {
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking ticket? Refund will be initiated.')) return;
    try {
      setCancelStatus({ id: bookingId, loading: true });
      await api.put(`/bookings/${bookingId}/cancel`);
      dispatch(fetchMyBookings());
      alert('Booking ticket cancelled successfully.');
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancelStatus({ id: null, loading: false });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Profile Banner Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start gap-6 shadow-2xl">
        <div className="relative">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400'}
            alt={user?.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-[#E50914] shadow-xl"
          />
          <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#E50914] text-white shadow-lg">
            <FiUser className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <h1 className="text-2xl font-black text-white">{user?.name}</h1>
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
              <FiAward className="w-3 h-3" /> {user?.loyaltyPoints || 100} Loyalty Points
            </span>
            {user?.role === 'admin' && (
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <FiShield className="w-3 h-3" /> Admin
              </span>
            )}
          </div>

          <p className="text-xs text-gray-400">{user?.email} • {user?.phone || 'No phone added'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'bookings'
              ? 'bg-[#E50914] text-white shadow-lg shadow-red-600/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FiBookmark className="w-4 h-4" /> My Booked Tickets ({myBookings?.length || 0})
        </button>
      </div>

      {/* Booked Tickets List */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-xs animate-pulse">Loading your bookings...</div>
          ) : myBookings?.length === 0 ? (
            <div className="glass-card p-12 rounded-3xl text-center border border-white/10 space-y-3">
              <FiBookmark className="w-10 h-10 text-gray-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Tickets Booked Yet</h3>
              <p className="text-xs text-gray-400">Discover blockbuster movies and pick your seats!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myBookings?.map((b) => (
                <div key={b._id} className="glass-card p-6 rounded-3xl border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4">
                  <div className="flex gap-4">
                    <img
                      src={b.movie?.posterUrl || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600'}
                      alt={b.movie?.title}
                      className="w-20 h-28 rounded-2xl object-cover border border-white/10"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-white/10 text-gray-300">
                          {b.bookingId}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            b.bookingStatus === 'Confirmed'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : b.bookingStatus === 'Pending'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              : 'bg-red-500/10 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white line-clamp-1">{b.movie?.title}</h3>
                      <p className="text-xs text-[#E50914] font-semibold">{b.theatre?.name}</p>

                      <div className="text-[11px] text-gray-400 space-y-0.5">
                        <p className="flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5" /> {b.show?.date ? new Date(b.show.date).toLocaleDateString() : 'Today'} • {b.show?.startTime || '10:30 AM'}</p>
                        <p className="font-bold text-white">Seats: {b.seats?.join(', ')} ({b.seatCategory})</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-gray-400 text-[10px] uppercase block">Total Amount</span>
                      <span className="text-base font-black text-amber-400">₹{b.grandTotal}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.bookingStatus === 'Pending' && (
                        <Link
                          to={`/checkout/${b._id}`}
                          className="px-3 py-1.5 rounded-xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <FiCreditCard className="w-3.5 h-3.5" /> Pay Now
                        </Link>
                      )}
                      {b.bookingStatus === 'Confirmed' && (
                        <button
                          onClick={() => setSelectedTicket(b)}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <IoQrCodeOutline className="w-4 h-4 text-[#E50914]" /> View Ticket
                        </button>
                      )}

                      {b.bookingStatus !== 'Cancelled' && (
                        <button
                          onClick={() => handleCancelBooking(b._id)}
                          disabled={cancelStatus.loading && cancelStatus.id === b._id}
                          className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                          Cancel Ticket
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ticket QR Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm glass-dropdown p-6 rounded-3xl border border-white/10 text-center space-y-4">
            <button onClick={() => setSelectedTicket(null)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white">
              <FiX className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">CineBook Digital Ticket</h3>
            <p className="text-xs text-gray-400">Scan at theatre entrance for access</p>

            <div className="bg-white p-4 rounded-2xl w-48 h-48 mx-auto flex items-center justify-center border-4 border-[#E50914]">
              {/* QR Representation */}
              <div className="text-black font-mono text-center">
                <IoQrCodeOutline className="w-32 h-32 text-black mx-auto" />
                <span className="text-[10px] font-bold tracking-widest">{selectedTicket.bookingId}</span>
              </div>
            </div>

            <div className="text-left text-xs space-y-1 bg-white/5 p-4 rounded-2xl border border-white/5">
              <p className="font-bold text-white">{selectedTicket.movie?.title}</p>
              <p className="text-gray-400">{selectedTicket.theatre?.name}</p>
              <p className="text-amber-400 font-semibold">Seats: {selectedTicket.seats?.join(', ')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
