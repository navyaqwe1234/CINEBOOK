import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedShow } from '../../redux/slices/bookingSlice';
import { openCityModal } from '../../redux/slices/citySlice';
import api from '../../services/api';
import { FALLBACK_POSTER, formatDuration } from '../../utils/media';
import { FiMapPin, FiTv, FiCheckCircle } from 'react-icons/fi';

const ShowsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const movieId = searchParams.get('movie');
  const { selectedCity } = useSelector((state) => state.city);

  const [shows, setShows] = useState([]);
  const [movie, setMovie] = useState(null);
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [loading, setLoading] = useState(true);

  const dates = [0, 1, 2, 3].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return {
      offset,
      dayName:
        offset === 0
          ? 'Today'
          : offset === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      fullDate: d.toISOString().split('T')[0],
    };
  });

  useEffect(() => {
    fetchShowtimes();
  }, [movieId, selectedCity, selectedDate]);

  const fetchShowtimes = async () => {
    try {
      setLoading(true);
      const chosenDate = dates[selectedDate].fullDate;
      const res = await api.get('/shows', {
        params: { movie: movieId, city: selectedCity?.name, date: chosenDate },
      });
      setShows(res.data.shows || []);
      if (res.data.shows?.length > 0 && res.data.shows[0].movie) {
        setMovie(res.data.shows[0].movie);
      } else if (movieId) {
        const movieRes = await api.get(`/movies/${movieId}`);
        setMovie(movieRes.data.movie);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectShowtime = (show) => {
    dispatch(setSelectedShow(show));
    navigate(`/shows/${show._id}/seats`);
  };

  const availableFormats = ['All', ...new Set(shows.map((s) => s.format).filter(Boolean))];
  const filteredShows =
    selectedFormat === 'All' ? shows : shows.filter((s) => s.format === selectedFormat);

  const theatresMap = {};
  filteredShows.forEach((show) => {
    const tId = show.theatre?._id || 't1';
    if (!theatresMap[tId]) {
      theatresMap[tId] = {
        theatre: show.theatre,
        shows: [],
      };
    }
    theatresMap[tId].shows.push(show);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Movie Summary Header */}
      {movie && (
        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col sm:flex-row items-center gap-6 shadow-2xl">
          <img
            src={movie.posterUrl || FALLBACK_POSTER}
            alt={movie.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_POSTER;
            }}
            className="w-20 h-28 rounded-2xl object-cover border border-white/10 flex-shrink-0"
          />
          <div className="space-y-1 text-center sm:text-left flex-1">
            <h1 className="text-2xl font-black text-white">{movie.title}</h1>
            <p className="text-xs text-gray-400">
              {movie.genre?.join(', ')} • {formatDuration(movie.duration)} ({movie.duration} mins) • {movie.rating}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              {movie.format?.map((fmt) => (
                <span key={fmt} className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-gray-200">
                  {fmt}
                </span>
              ))}
              {movie.language?.map((lang) => (
                <span
                  key={lang}
                  className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
          <button
            onClick={() => dispatch(openCityModal())}
            className="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-200 flex items-center gap-2"
          >
            <FiMapPin className="text-[#E50914]" /> {selectedCity?.name || 'Mumbai'} (Change)
          </button>
        </div>
      )}

      {/* Date & Format Picker Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {dates.map((d) => (
            <button
              key={d.offset}
              onClick={() => setSelectedDate(d.offset)}
              className={`flex flex-col items-center px-5 py-3 rounded-2xl border transition-all flex-shrink-0 ${
                selectedDate === d.offset
                  ? 'bg-[#E50914] text-white border-[#E50914] shadow-lg shadow-red-600/30 font-bold scale-105'
                  : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
              }`}
            >
              <span className="text-[10px] uppercase font-bold tracking-wider">{d.dayName}</span>
              <span className="text-lg font-black">{d.dateNum}</span>
              <span className="text-[10px] text-gray-300">{d.month}</span>
            </button>
          ))}
        </div>

        {/* Format Filters */}
        {availableFormats.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {availableFormats.map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  selectedFormat === fmt
                    ? 'bg-amber-500 text-black border-amber-500'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Theatres & Showtimes List */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FiMapPin className="text-[#E50914]" /> {Object.keys(theatresMap).length} Cinemas in {selectedCity?.name || 'Mumbai'}
          </h2>
          <div className="flex items-center gap-4 text-[11px] text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Fast Filling
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400 text-xs animate-pulse">Searching available showtimes...</div>
        ) : Object.keys(theatresMap).length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center border border-white/10 space-y-3">
            <FiTv className="w-10 h-10 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No Showtimes Available</h3>
            <p className="text-xs text-gray-400">Try selecting a different date, format, or city location.</p>
          </div>
        ) : (
          Object.values(theatresMap).map(({ theatre, shows: tShows }) => (
            <div key={theatre?._id || Math.random()} className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
              {/* Theatre Info */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {theatre?.name || 'PVR INOX Cinema'}
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <FiCheckCircle className="w-3 h-3" /> M-Ticket
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400">{theatre?.address || 'City Center Mall'}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {theatre?.facilities?.map((fac) => (
                    <span key={fac} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-medium text-gray-300 border border-white/5">
                      {fac}
                    </span>
                  ))}
                </div>
              </div>

              {/* Showtimes Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {tShows.map((show) => {
                  const bookedCount = (show.bookedSeats || []).length;
                  const isFastFilling = bookedCount >= 5;
                  return (
                    <button
                      key={show._id}
                      onClick={() => handleSelectShowtime(show)}
                      className="p-3.5 rounded-2xl bg-white/5 hover:bg-[#E50914] border border-white/10 hover:border-[#E50914] text-center transition-all group hover:scale-105"
                    >
                      <p className={`text-sm font-black ${isFastFilling ? 'text-amber-400' : 'text-emerald-400'} group-hover:text-white`}>
                        {show.startTime}
                      </p>
                      <p className="text-[10px] text-gray-300 group-hover:text-gray-100 mt-0.5 truncate">
                        {show.screen?.name || 'Screen 1'}
                      </p>
                      <p className="text-[10px] text-gray-400 group-hover:text-gray-200">
                        {show.format || '2D'} • {show.language || 'Hindi'}
                      </p>
                      <p className="text-[10px] font-bold text-gray-300 group-hover:text-white mt-1">
                        From ₹{show.ticketPrices?.Silver || 180}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ShowsPage;
