import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setFilter } from '../../redux/slices/movieSlice';
import MovieCard from '../../components/common/MovieCard';
import { FALLBACK_BANNER, FALLBACK_POSTER, formatDuration, getEmbedTrailerUrl } from '../../utils/media';
import { FiPlay, FiStar, FiCalendar, FiTag, FiChevronRight, FiFilm, FiZap, FiTrendingUp } from 'react-icons/fi';

const GENRES = ['Action', 'Sci-Fi', 'Thriller', 'Romance', 'Drama', 'Adventure'];
const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu'];

const HomePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { trendingMovies, nowShowingMovies, upcomingMovies, loading } = useSelector((state) => state.movies);

  const [trailerUrl, setTrailerUrl] = useState(null);

  const handleCategoryClick = (type, value) => {
    dispatch(setFilter({ [type]: value }));
    navigate(`/movies?${type}=${encodeURIComponent(value)}`);
  };

  const heroMovie = trendingMovies[0] || nowShowingMovies[0] || {
    _id: '1',
    title: 'Interstellar: Beyond Horizons',
    description: 'When Earth becomes uninhabitable, a team of ex-NASA astronauts travels through a newly discovered wormhole in search of a new home for humanity.',
    bannerUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1600',
    posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600',
    avgRating: 4.9,
    genre: ['Sci-Fi', 'Adventure'],
    format: ['IMAX 3D', '4DX'],
    duration: 169,
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Showcase Banner */}
      <section className="relative w-full min-h-[500px] sm:min-h-[560px] flex items-end overflow-hidden">
        <img
          src={heroMovie.bannerUrl || FALLBACK_BANNER}
          alt={heroMovie.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_BANNER;
          }}
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/75 to-[#0F172A]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/60 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 pb-12 pt-10 w-full flex flex-col md:flex-row items-center md:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#E50914] text-white shadow-lg shadow-red-600/30 flex items-center gap-1">
                <FiTrendingUp className="w-3.5 h-3.5" /> {heroMovie.boxOfficeTag || 'Blockbuster Premiere'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {formatDuration(heroMovie.duration)}
              </span>
              {heroMovie.format?.map((fmt) => (
                <span key={fmt} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-gray-200 border border-white/20">
                  {fmt}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-6xl font-black text-white leading-tight tracking-tight">
              {heroMovie.title}
            </h1>

            <p className="text-xs sm:text-sm text-gray-300 line-clamp-3 leading-relaxed">
              {heroMovie.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={`/movies/${heroMovie._id}`}
                className="px-6 py-3.5 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold shadow-xl shadow-red-600/30 transition-all hover:scale-105 flex items-center gap-2"
              >
                <FiFilm className="w-4 h-4" /> Book Tickets Now
              </Link>
              <button
                onClick={() => setTrailerUrl(getEmbedTrailerUrl(heroMovie.trailerUrl))}
                className="px-6 py-3.5 rounded-2xl glass-panel hover:bg-white/10 text-white text-xs font-bold transition-all flex items-center gap-2 border border-white/20"
              >
                <FiPlay className="w-4 h-4 text-[#F59E0B] fill-current" /> Watch Trailer
              </button>
            </div>
          </div>

          {/* Sharp Foreground Poster */}
          <Link
            to={`/movies/${heroMovie._id}`}
            className="hidden md:block w-52 aspect-[2/3] rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl hover:scale-105 transition-transform flex-shrink-0"
          >
            <img
              src={heroMovie.posterUrl || FALLBACK_POSTER}
              alt={heroMovie.title}
              className="w-full h-full object-cover"
            />
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        {/* Categories Bar */}
        <section className="glass-panel p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Quick Filters</h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => handleCategoryClick('genre', genre)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-[#E50914]/10 hover:border-[#E50914] text-xs font-semibold text-gray-300 hover:text-white border border-white/10 transition-all"
              >
                {genre}
              </button>
            ))}
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                onClick={() => handleCategoryClick('language', lang)}
                className="px-4 py-2 rounded-xl bg-amber-500/5 hover:bg-amber-500/10 text-xs font-semibold text-amber-400 border border-amber-500/20 transition-all"
              >
                {lang}
              </button>
            ))}
          </div>
        </section>

        {/* Now Showing Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <FiZap className="text-[#E50914]" /> Now Showing in Cinemas
              </h2>
              <p className="text-xs text-gray-400">Book your favorite seats for current releases</p>
            </div>
            <Link to="/movies?status=now-showing" className="text-xs font-bold text-[#E50914] hover:underline flex items-center gap-1">
              View All <FiChevronRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="aspect-[2/3] rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {nowShowingMovies?.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* Offers Banner Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 relative overflow-hidden flex items-center gap-4 bg-gradient-to-r from-amber-500/10 to-transparent">
            <div className="w-14 h-14 rounded-2xl bg-[#F59E0B] text-black font-black flex items-center justify-center text-xl flex-shrink-0 shadow-lg shadow-amber-500/30">
              50%
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                PROMO CODE: CINEFIRST50
              </span>
              <h3 className="text-base font-bold text-white">First Booking Special Offer</h3>
              <p className="text-xs text-gray-400">Get 50% instant discount up to ₹150 on your ticket purchase.</p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-red-500/30 relative overflow-hidden flex items-center gap-4 bg-gradient-to-r from-red-500/10 to-transparent">
            <div className="w-14 h-14 rounded-2xl bg-[#E50914] text-white font-black flex items-center justify-center text-xl flex-shrink-0 shadow-lg shadow-red-600/30">
              ₹100
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-400">
                PROMO CODE: WEEKEND100
              </span>
              <h3 className="text-base font-bold text-white">Weekend Blockbuster Special</h3>
              <p className="text-xs text-gray-400">Flat ₹100 discount on 2 or more tickets booked for weekend shows.</p>
            </div>
          </div>
        </section>

        {/* Upcoming Movies Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <FiCalendar className="text-[#F59E0B]" /> Upcoming Releases
              </h2>
              <p className="text-xs text-gray-400">Sneak peek at upcoming blockbusters</p>
            </div>
            <Link to="/movies?status=upcoming" className="text-xs font-bold text-[#E50914] hover:underline flex items-center gap-1">
              View All <FiChevronRight />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {upcomingMovies?.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        </section>
      </div>

      {/* Trailer Player Modal */}
      {trailerUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl glass-dropdown rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <button
              onClick={() => setTrailerUrl(null)}
              className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold hover:bg-[#E50914]"
            >
              ✕ Close
            </button>
            <div className="aspect-video w-full">
              <iframe
                src={trailerUrl}
                title="Movie Trailer"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
