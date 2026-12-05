import React, { useState } from 'react';
import api from '../../services/api';
import { FiX, FiFilm, FiPlus } from 'react-icons/fi';

const AddMovieModal = ({ isOpen, onClose, onMovieAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    genre: 'Action, Sci-Fi',
    language: 'English, Hindi',
    format: '2D, 3D, IMAX',
    duration: 140,
    rating: 'UA',
    releaseDate: '2026-08-01',
    posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600',
    bannerUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    director: 'Christopher Nolan',
  });

  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const moviePayload = {
        ...formData,
        genre: formData.genre.split(',').map((g) => g.trim()),
        language: formData.language.split(',').map((l) => l.trim()),
        format: formData.format.split(',').map((f) => f.trim()),
        duration: Number(formData.duration),
      };

      await api.post('/movies', moviePayload);
      alert('New Movie added to CineBook catalog!');
      onMovieAdded();
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to add movie');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl glass-dropdown p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white">
          <FiX className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E50914]/10 text-[#E50914] flex items-center justify-center border border-[#E50914]/30">
            <FiFilm className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Add New Movie</h2>
            <p className="text-xs text-gray-400">Publish a new blockbuster to CineBook catalog</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-gray-300 font-semibold mb-1">Movie Title</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Description / Plot Synopsis</label>
            <textarea
              rows="3"
              name="description"
              required
              value={formData.description}
              onChange={handleChange}
              className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Genres (comma separated)</label>
              <input
                type="text"
                name="genre"
                required
                value={formData.genre}
                onChange={handleChange}
                className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Languages (comma separated)</label>
              <input
                type="text"
                name="language"
                required
                value={formData.language}
                onChange={handleChange}
                className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Duration (mins)</label>
              <input
                type="number"
                name="duration"
                required
                value={formData.duration}
                onChange={handleChange}
                className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Rating</label>
              <select
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
              >
                <option value="U">U</option>
                <option value="UA">UA</option>
                <option value="A">A</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Director</label>
              <input
                type="text"
                name="director"
                required
                value={formData.director}
                onChange={handleChange}
                className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Poster Image URL</label>
            <input
              type="url"
              name="posterUrl"
              required
              value={formData.posterUrl}
              onChange={handleChange}
              className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-semibold mb-1">Backdrop Banner URL</label>
            <input
              type="url"
              name="bannerUrl"
              required
              value={formData.bannerUrl}
              onChange={handleChange}
              className="w-full bg-[#0F172A] text-white p-3 rounded-2xl border border-white/10"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-all"
          >
            <FiPlus className="w-4 h-4" /> {loading ? 'Publishing Movie...' : 'Publish Movie to Catalog'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddMovieModal;
