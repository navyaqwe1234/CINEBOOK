import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { openCityModal } from '../../redux/slices/citySlice';
import { logout } from '../../redux/slices/authSlice';
import { setFilter } from '../../redux/slices/movieSlice';
import { FiMapPin, FiSearch, FiUser, FiLogOut, FiBookmark, FiFilm, FiMenu, FiX, FiShield } from 'react-icons/fi';

const Navbar = ({ onOpenAuthModal }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { selectedCity } = useSelector((state) => state.city);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      dispatch(setFilter({ search: searchTerm.trim() }));
      navigate(`/movies?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Movies', path: '/movies' },
    { name: 'Theatres', path: '/theatres' },
    { name: 'Offers', path: '/offers' },
  ];

  return (
    <nav className="glass-panel sticky top-0 z-40 px-4 sm:px-8 py-3.5 border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand Logo & City Selector */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-[#E50914] rounded-xl flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5h14a2 2 0 012 2v3a2 2 0 00-2 2 2 2 0 002 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 002-2 2 2 0 00-2-2V7a2 2 0 012-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-wider text-white">CINE<span className="text-[#E50914]">BOOK</span></h1>
              <p className="text-[9px] text-gray-400 tracking-widest uppercase font-semibold">Book Movies. Anytime.</p>
            </div>
          </Link>

          {/* City Selector Button */}
          <button
            onClick={() => dispatch(openCityModal())}
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-300 hover:text-white transition-all"
          >
            <FiMapPin className="text-[#E50914] w-4 h-4" />
            <span>{selectedCity?.name || 'Select City'}</span>
          </button>
        </div>

        {/* Center: Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search for movies, actors, directors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0F172A]/90 text-white pl-10 pr-4 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#E50914] text-xs transition-all placeholder:text-gray-500"
          />
        </form>

        {/* Right: Navigation Links & User Menu */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`transition-colors ${
                  location.pathname === link.path ? 'text-[#E50914] font-bold' : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              >
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400'}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#E50914]"
                />
                <span className="text-xs font-semibold text-white max-w-[90px] truncate">{user?.name}</span>
              </button>

              {/* Profile Dropdown */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-dropdown rounded-2xl border border-white/10 shadow-2xl py-2 z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <FiUser className="w-4 h-4 text-[#E50914]" /> Profile & Dashboard
                  </Link>
                  <Link
                    to="/bookings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <FiBookmark className="w-4 h-4 text-[#F59E0B]" /> Booking History
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-emerald-400 hover:bg-white/10 transition-colors font-semibold"
                    >
                      <FiShield className="w-4 h-4" /> Admin Control Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      dispatch(logout());
                      setIsProfileMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-red-400 hover:bg-white/10 transition-colors border-t border-white/10 text-left"
                  >
                    <FiLogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => onOpenAuthModal ? onOpenAuthModal('login') : navigate('/login')}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#E50914] hover:bg-[#b80710] shadow-lg shadow-red-600/30 transition-all hover:scale-105"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10"
          >
            {isMobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden mt-3 p-4 glass-dropdown rounded-2xl border border-white/10 flex flex-col gap-3">
          <button
            onClick={() => {
              dispatch(openCityModal());
              setIsMobileMenuOpen(false);
            }}
            className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 text-xs font-semibold text-gray-300"
          >
            <span className="flex items-center gap-2"><FiMapPin className="text-[#E50914]" /> City</span>
            <span>{selectedCity?.name}</span>
          </button>
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 text-sm text-gray-300 hover:text-white font-medium"
            >
              {link.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
