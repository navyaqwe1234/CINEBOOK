import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMovies, setFilter, resetFilters } from '../../redux/slices/movieSlice';
import MovieCard from '../../components/common/MovieCard';
import { FiFilter, FiSearch, FiRefreshCw, FiFilm } from 'react-icons/fi';

const GENRES = ['All', 'Action', 'Sci-Fi', 'Thriller', 'Drama', 'Adventure', 'Fantasy', 'Crime', 'Period', 'Horror', 'Comedy'];
const LANGUAGES = ['All', 'Hindi', 'English', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi'];
const FORMATS = ['All', '2D', '3D', 'IMAX', '4DX'];
const RATINGS = ['All', 'U', 'UA', 'A'];

const MoviesPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { movies, filters, loading } = useSelector((state) => state.movies);

  useEffect(() => {
    const search = searchParams.get('q') || '';
    const genre = searchParams.get('genre') || '';
    const language = searchParams.get('language') || '';
    const status = searchParams.get('status') || '';

    dispatch(setFilter({ search, genre, language, status }));
    dispatch(fetchMovies({ search, genre, language, status }));
  }, [dispatch, searchParams]);

  const handleFilterChange = (key, value) => {
    const val = value === 'All' ? '' : value;
    dispatch(setFilter({ [key]: val }));

    const updatedParams = new URLSearchParams(searchParams);
    if (val) updatedParams.set(key, val);
    else updatedParams.delete(key);

    setSearchParams(updatedParams);
    dispatch(fetchMovies({ ...filters, [key]: val }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            <FiFilm className="text-[#E50914]" /> Explore Movies
          </h1>
          <p className="text-xs text-gray-400">Discover & filter blockbusters in your favorite language and format</p>
        </div>
        <button
          onClick={() => {
            dispatch(resetFilters());
            setSearchParams({});
            dispatch(fetchMovies());
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 flex items-center gap-2 border border-white/10 transition-colors"
        >
          <FiRefreshCw className="w-3.5 h-3.5" /> Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-white/10 pb-3">
              <FiFilter className="text-[#E50914]" /> Filter Search
            </div>

            {/* Language */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Language</label>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleFilterChange('language', lang)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      (filters.language === lang || (lang === 'All' && !filters.language))
                        ? 'bg-[#E50914] text-white shadow-md'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Genre */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Genre</label>
              <div className="flex flex-wrap gap-1.5">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    onClick={() => handleFilterChange('genre', g)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      (filters.genre === g || (g === 'All' && !filters.genre))
                        ? 'bg-[#E50914] text-white shadow-md'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Format */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase">Format</label>
              <div className="flex flex-wrap gap-1.5">
                {FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => handleFilterChange('format', fmt)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      (filters.format === fmt || (fmt === 'All' && !filters.format))
                        ? 'bg-amber-500 text-black font-bold shadow-md'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Movies Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="aspect-[2/3] rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : movies?.length === 0 ? (
            <div className="glass-card p-12 rounded-3xl text-center border border-white/10 space-y-3">
              <FiFilm className="w-12 h-12 text-gray-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Movies Found</h3>
              <p className="text-xs text-gray-400">Try adjusting your search criteria or resetting filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {movies?.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MoviesPage;
