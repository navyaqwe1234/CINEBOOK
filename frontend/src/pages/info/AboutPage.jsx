import React from 'react';
import { Link } from 'react-router-dom';
import { FiFilm, FiTv, FiShield, FiSmile, FiZap, FiAward } from 'react-icons/fi';

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
      {/* Hero Banner */}
      <div className="glass-panel p-8 sm:p-14 rounded-3xl border border-white/10 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#E50914]/20 rounded-full blur-3xl" />
        <span className="px-3.5 py-1 rounded-full text-xs font-extrabold uppercase bg-[#E50914]/10 text-[#E50914] border border-[#E50914]/30">
          Book Movies. Anytime. Anywhere.
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white">
          Redefining Cinema Ticketing for <span className="text-gradient-red">Millions</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-300 max-w-2xl mx-auto leading-relaxed">
          CineBook is a next-generation movie ticket booking platform built to deliver a seamless, cinematic reservation experience across top multiplexes nationwide.
        </p>
      </div>

      {/* Feature Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E50914]/10 text-[#E50914] flex items-center justify-center border border-[#E50914]/30">
            <FiFilm className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Instant Seat Booking</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Pick your exact preferred seats on interactive cinema grids with real-time availability updates.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/30">
            <FiZap className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Razorpay Secure Checkout</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Enjoy 256-bit encrypted payments with UPI, Credit/Debit cards, NetBanking, and instant refunds.
          </p>
        </div>

        <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <FiShield className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">M-Ticket Digital QR Entry</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Skip box-office queues! Show your digital QR ticket directly at theatre entrances for paperless entry.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
