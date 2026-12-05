import React from 'react';
import { Link } from 'react-router-dom';
import { FiFilm, FiHome } from 'react-icons/fi';

const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-24 h-24 rounded-full bg-[#E50914]/10 text-[#E50914] border-2 border-[#E50914]/30 flex items-center justify-center shadow-2xl shadow-red-600/30">
        <FiFilm className="w-12 h-12" />
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-red-500/10 text-red-400 border border-red-500/30">
          Error 404
        </span>
        <h1 className="text-4xl font-black text-white">Movie Reel Not Found!</h1>
        <p className="text-xs text-gray-400 max-w-sm mx-auto">
          The page or scene you are looking for has been cut from the final edit or does not exist.
        </p>
      </div>

      <Link
        to="/"
        className="px-6 py-3 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
      >
        <FiHome className="w-4 h-4" /> Return to Home Page
      </Link>
    </div>
  );
};

export default NotFoundPage;
