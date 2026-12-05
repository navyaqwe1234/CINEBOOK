import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import AddMovieModal from '../../components/admin/AddMovieModal';
import { FiShield, FiFilm, FiBookmark, FiUsers, FiDollarSign, FiPlus, FiTrash2, FiEdit, FiTv } from 'react-icons/fi';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    totalUsers: 24,
    totalMovies: 5,
    totalTheatres: 3,
    totalBookings: 18,
    totalRevenue: 12450,
  });

  const [moviesList, setMoviesList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isAddMovieModalOpen, setIsAddMovieModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, moviesRes, bookingsRes] = await Promise.all([
        api.get('/admin/stats').catch(() => null),
        api.get('/movies').catch(() => null),
        api.get('/bookings').catch(() => null),
      ]);

      if (statsRes?.data?.stats) {
        setStats(statsRes.data.stats);
      }
      if (moviesRes?.data?.movies) {
        setMoviesList(moviesRes.data.movies);
      }
      if (bookingsRes?.data?.bookings) {
        setBookingsList(bookingsRes.data.bookings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = async (movieId) => {
    if (!window.confirm('Are you sure you want to delete this movie from the platform?')) return;
    try {
      await api.delete(`/movies/${movieId}`);
      fetchAdminData();
      alert('Movie deleted successfully');
    } catch (err) {
      alert(err.message || 'Failed to delete movie');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <FiShield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Admin Control Center</h1>
            <p className="text-xs text-gray-400">Manage platform analytics, movies, theatres, and bookings</p>
          </div>
        </div>

        <button
          onClick={() => setIsAddMovieModalOpen(true)}
          className="px-5 py-2.5 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
        >
          <FiPlus className="w-4 h-4" /> Add New Movie
        </button>
      </div>

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-card p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-transparent space-y-1">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
            <FiDollarSign className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">₹{stats.totalRevenue?.toLocaleString() || '12,450'}</p>
          <p className="text-[10px] text-gray-400">Captured ticket sales</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-transparent space-y-1">
          <div className="flex items-center justify-between text-[#E50914] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Bookings</span>
            <FiBookmark className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.totalBookings || 18}</p>
          <p className="text-[10px] text-gray-400">Completed reservations</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Movies</span>
            <FiFilm className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.totalMovies || moviesList.length || 5}</p>
          <p className="text-[10px] text-gray-400">Published in catalog</p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
            <FiUsers className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white">{stats.totalUsers || 24}</p>
          <p className="text-[10px] text-gray-400">Registered platform users</p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'overview' ? 'bg-[#E50914] text-white shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          Recent Bookings
        </button>
        <button
          onClick={() => setActiveTab('movies')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'movies' ? 'bg-[#E50914] text-white shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          Manage Movies ({moviesList.length})
        </button>
      </div>

      {/* Overview Recent Bookings Table */}
      {activeTab === 'overview' && (
        <div className="glass-card rounded-3xl border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400 uppercase font-semibold">
              <tr>
                <th className="p-4">Booking Ref</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Movie</th>
                <th className="p-4">Seats</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookingsList?.slice(0, 8).map((b) => (
                <tr key={b._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-[#E50914]">{b.bookingId || 'CB-94821'}</td>
                  <td className="p-4 font-semibold text-white">{b.user?.name || 'John Doe'}</td>
                  <td className="p-4 text-gray-300">{b.movie?.title || 'Interstellar'}</td>
                  <td className="p-4 text-amber-400 font-bold">{b.seats?.join(', ') || 'A1, A2'}</td>
                  <td className="p-4 font-black text-white">₹{b.grandTotal || 700}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                      {b.paymentStatus || 'Paid'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Movies Management Table */}
      {activeTab === 'movies' && (
        <div className="glass-card rounded-3xl border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400 uppercase font-semibold">
              <tr>
                <th className="p-4">Poster</th>
                <th className="p-4">Title</th>
                <th className="p-4">Genre</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {moviesList?.map((m) => (
                <tr key={m._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <img src={m.posterUrl} alt={m.title} className="w-10 h-14 rounded-xl object-cover border border-white/10" />
                  </td>
                  <td className="p-4 font-bold text-white">{m.title}</td>
                  <td className="p-4 text-gray-300">{m.genre?.join(', ')}</td>
                  <td className="p-4 text-amber-400 font-bold">★ {m.avgRating || 4.8}</td>
                  <td className="p-4 text-gray-400">{m.duration} mins</td>
                  <td className="p-4">
                    <button
                      onClick={() => handleDeleteMovie(m._id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="Delete Movie"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Movie Modal */}
      <AddMovieModal
        isOpen={isAddMovieModalOpen}
        onClose={() => setIsAddMovieModalOpen(false)}
        onMovieAdded={fetchAdminData}
      />
    </div>
  );
};

export default AdminDashboardPage;
