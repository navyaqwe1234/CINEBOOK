import React from 'react';
import { Link } from 'react-router-dom';
import { FiFilm, FiGlobe, FiShield, FiHeart } from 'react-icons/fi';
import { FaTwitter, FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-[#0B1120] text-gray-400 border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#E50914] rounded-xl flex items-center justify-center shadow-lg shadow-red-600/30">
                <FiFilm className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-black text-white">CINE<span className="text-[#E50914]">BOOK</span></h2>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              Experience seamless movie ticket booking across premium theatres nationwide. Discover blockbusters, pick seats, and enjoy cinematic moments.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E50914] flex items-center justify-center text-white transition-colors">
                <FaTwitter className="w-3.5 h-3.5" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E50914] flex items-center justify-center text-white transition-colors">
                <FaFacebookF className="w-3.5 h-3.5" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E50914] flex items-center justify-center text-white transition-colors">
                <FaInstagram className="w-3.5 h-3.5" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-[#E50914] flex items-center justify-center text-white transition-colors">
                <FaYoutube className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Explore Movies</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/movies?status=now-showing" className="hover:text-white transition-colors">Now Showing</Link></li>
              <li><Link to="/movies?status=upcoming" className="hover:text-white transition-colors">Upcoming Movies</Link></li>
              <li><Link to="/movies?status=trending" className="hover:text-white transition-colors">Trending Blockbusters</Link></li>
              <li><Link to="/theatres" className="hover:text-white transition-colors">Top Cinemas & Screens</Link></li>
              <li><Link to="/offers" className="hover:text-white transition-colors">Exclusive Offers & Promo</Link></li>
            </ul>
          </div>

          {/* Col 3: Popular Genres */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Popular Genres</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/movies?genre=Action" className="hover:text-white transition-colors">Action & Thriller</Link></li>
              <li><Link to="/movies?genre=Sci-Fi" className="hover:text-white transition-colors">Sci-Fi & Fantasy</Link></li>
              <li><Link to="/movies?genre=Romance" className="hover:text-white transition-colors">Romance & Musical</Link></li>
              <li><Link to="/movies?genre=Drama" className="hover:text-white transition-colors">Drama & Mystery</Link></li>
              <li><Link to="/movies?format=IMAX" className="hover:text-white transition-colors">IMAX 3D Experience</Link></li>
            </ul>
          </div>

          {/* Col 4: Customer Care & Legal */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Customer Support</h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About CineBook</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 CineBook Platform. All rights reserved.</p>
          <div className="flex items-center gap-2 text-gray-500">
            <span>Built with</span>
            <FiHeart className="w-3.5 h-3.5 text-[#E50914] fill-current" />
            <span>for Movie Enthusiasts Everywhere.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
