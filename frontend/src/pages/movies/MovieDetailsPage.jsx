import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMovieById } from '../../redux/slices/movieSlice';
import api from '../../services/api';
import { FALLBACK_BANNER, FALLBACK_POSTER, formatDuration, getEmbedTrailerUrl } from '../../utils/media';
import { FiStar, FiClock, FiCalendar, FiPlay, FiFilm, FiMessageSquare, FiSend, FiCheck, FiShare2, FiHeart } from 'react-icons/fi';

const MovieDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedMovie: movie, loading } = useSelector((state) => state.movies);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [trailerModal, setTrailerModal] = useState(false);

  useEffect(() => {
    dispatch(fetchMovieById(id));
    fetchReviews();
  }, [dispatch, id]);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/movie/${id}`);
      setReviews(res.data.reviews || []);
    } catch (err) {}
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please log in to submit a review');
      return;
    }
    if (!newComment.trim()) return;

    try {
      setReviewSubmitLoading(true);
      await api.post('/reviews', { movieId: id, rating: newRating, comment: newComment.trim() });
      setNewComment('');
      fetchReviews();
      dispatch(fetchMovieById(id));
      alert('Review posted successfully!');
    } catch (err) {
      alert(err.message || 'Failed to post review');
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  if (loading || !movie) {
    return <div className="max-w-7xl mx-auto p-12 text-center text-gray-400 text-sm animate-pulse">Loading movie details...</div>;
  }

  return (
    <div className="space-y-12 pb-16">
      {/* Banner & Poster Header */}
      <div className="relative min-h-[460px] flex items-end overflow-hidden">
        <img
          src={movie.bannerUrl || FALLBACK_BANNER}
          alt={movie.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_BANNER;
          }}
          className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/75 to-[#0F172A]/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 py-10 w-full flex flex-col md:flex-row items-center md:items-end gap-8">
          {/* Poster */}
          <div className="w-48 sm:w-56 aspect-[2/3] rounded-3xl overflow-hidden glass-panel border-2 border-white/20 shadow-2xl flex-shrink-0">
            <img
              src={movie.posterUrl || FALLBACK_POSTER}
              alt={movie.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_POSTER;
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Text & Quick Info */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                <FiStar className="w-3 h-3 fill-current" /> {movie.avgRating || 4.8} / 5 ({movie.numReviews?.toLocaleString() || '1,200'} Votes)
              </span>
              {movie.boxOfficeTag && (
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#E50914] text-white">
                  {movie.boxOfficeTag}
                </span>
              )}
              {movie.theatreCount > 0 && (
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Playing in {movie.theatreCount} Theatres Across India
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-gray-200">
                {movie.rating}
              </span>
              {movie.format?.map((fmt) => (
                <span key={fmt} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white border border-white/20">
                  {fmt}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">{movie.title}</h1>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-gray-300 font-medium">
              <span className="flex items-center gap-1.5"><FiClock className="text-[#E50914]" /> {formatDuration(movie.duration)} ({movie.duration} mins)</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><FiCalendar className="text-[#F59E0B]" /> {movie.isUpcoming ? 'Releasing' : 'Released'}: {new Date(movie.releaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span>•</span>
              <span>Languages: {movie.language?.join(', ')}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              <Link
                to={`/shows?movie=${movie._id}`}
                className="px-8 py-4 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold shadow-xl shadow-red-600/30 transition-all hover:scale-105 flex items-center gap-2"
              >
                <FiFilm className="w-4.5 h-4.5" /> Book Showtime Tickets
              </Link>
              <button
                onClick={() => setTrailerModal(true)}
                className="px-6 py-4 rounded-2xl glass-panel hover:bg-white/10 text-white text-xs font-bold transition-all flex items-center gap-2 border border-white/20"
              >
                <FiPlay className="w-4 h-4 text-[#F59E0B] fill-current" /> Watch Trailer
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Details Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Synopsis */}
        <section className="glass-panel p-8 rounded-3xl border border-white/10 space-y-3">
          <h2 className="text-xl font-bold text-white">About the Movie</h2>
          <p className="text-sm text-gray-300 leading-relaxed">{movie.description}</p>
        </section>

        {/* Cast & Crew */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-white">Cast & Crew</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {movie.cast?.map((actor, idx) => (
              <div key={idx} className="glass-card p-4 rounded-2xl border border-white/10 text-center space-y-2">
                <img
                  src={actor.image || '/actors/ranbir-kapoor.jpg'}
                  alt={actor.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/actors/ranbir-kapoor.jpg';
                  }}
                  className="w-20 h-20 rounded-full object-cover object-top mx-auto border-2 border-[#E50914] shadow-lg"
                />
                <p className="text-xs font-bold text-white truncate">{actor.name}</p>
                <p className="text-[10px] text-amber-400 truncate">{actor.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Reviews Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiMessageSquare className="text-[#E50914]" /> User Reviews ({reviews.length})
            </h2>
          </div>

          {/* Write Review Form */}
          <form onSubmit={handleReviewSubmit} className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white">Write a Review</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setNewRating(star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <FiStar className={`w-5 h-5 ${star <= newRating ? 'text-[#F59E0B] fill-current' : 'text-gray-600'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <textarea
                rows="3"
                placeholder="Share your thoughts about this movie..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full bg-[#0F172A] text-white p-4 rounded-2xl border border-white/10 focus:outline-none focus:border-[#E50914] text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={reviewSubmitLoading}
              className="px-6 py-2.5 rounded-xl bg-[#E50914] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#b80710] shadow-md"
            >
              <FiSend className="w-3.5 h-3.5" /> Submit Review
            </button>
          </form>

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="glass-card p-4 rounded-2xl border border-white/10 flex items-start gap-4">
                <img src={rev.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400'} alt="User" className="w-10 h-10 rounded-full object-cover" />
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-bold text-white">{rev.user?.name || 'CineBook Reviewer'}</p>
                    <div className="flex items-center text-amber-400 text-xs font-bold">
                      <FiStar className="w-3 h-3 fill-current mr-1" /> {rev.rating}/5
                    </div>
                  </div>
                  <p className="text-xs text-gray-300">{rev.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Trailer Modal */}
      {trailerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl glass-dropdown rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <button onClick={() => setTrailerModal(false)} className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold hover:bg-[#E50914]">
              ✕ Close
            </button>
            <div className="aspect-video w-full">
              <iframe src={getEmbedTrailerUrl(movie.trailerUrl)} title="Trailer" className="w-full h-full" allowFullScreen />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetailsPage;
