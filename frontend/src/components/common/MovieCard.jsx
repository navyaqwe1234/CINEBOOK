import React from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiClock, FiPlay } from 'react-icons/fi';
import { FALLBACK_POSTER, formatDuration } from '../../utils/media';

const MovieCard = ({ movie }) => {
  if (!movie) return null;

  return (
    <div className="group relative glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-[#E50914]/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-red-600/20 flex flex-col">
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-900">
        <img
          src={movie.posterUrl || FALLBACK_POSTER}
          alt={movie.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_POSTER;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Rating Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-panel border border-amber-500/30 text-amber-400 text-xs font-bold shadow-lg">
          <FiStar className="w-3.5 h-3.5 fill-current" />
          <span>{movie.avgRating || '4.8'}</span>
        </div>

        {/* Formats Badges */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          {movie.format?.slice(0, 2).map((fmt) => (
            <span
              key={fmt}
              className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-extrabold uppercase text-white border border-white/20"
            >
              {fmt}
            </span>
          ))}
        </div>

        {/* Hover Trailer Trigger Overlay */}
        <Link
          to={`/movies/${movie._id}`}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <div className="w-12 h-12 rounded-full bg-[#E50914] text-white flex items-center justify-center shadow-xl shadow-red-600/50 hover:scale-110 transition-transform">
            <FiPlay className="w-5 h-5 ml-0.5 fill-current" />
          </div>
        </Link>
      </div>

      {/* Movie Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-gray-400 mb-1">
            <span className="px-1.5 py-0.5 rounded bg-white/10 font-bold text-gray-300">{movie.rating || 'UA'}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <FiClock className="w-3 h-3" /> {formatDuration(movie.duration)}
            </span>
          </div>

          <h3 className="text-base font-bold text-white group-hover:text-[#E50914] transition-colors line-clamp-1 mb-1">
            {movie.title}
          </h3>

          <p className="text-xs text-gray-400 line-clamp-1 mb-3">{movie.genre?.join(', ')}</p>
        </div>

        <Link
          to={`/movies/${movie._id}`}
          className="w-full py-2.5 rounded-xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold text-center shadow-md shadow-red-600/20 transition-all block"
        >
          {movie.isUpcoming ? 'View Details' : 'Book Tickets'}
        </Link>
      </div>
    </div>
  );
};

export default MovieCard;
