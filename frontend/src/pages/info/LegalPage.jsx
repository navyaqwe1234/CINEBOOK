import React from 'react';

export const PrivacyPage = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-6">
    <h1 className="text-3xl font-black text-white">Privacy Policy</h1>
    <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-4 text-xs text-gray-300 leading-relaxed">
      <p>CineBook is committed to safeguarding your personal information. We collect user information such as Name, Email, Phone Number, and Payment references strictly to process ticket bookings and issue digital QR tickets.</p>
      <h3 className="text-sm font-bold text-white">Data Security & Encryption</h3>
      <p>All sensitive transactions are processed through 256-bit SSL encrypted channels via Razorpay SDK. We do not store raw credit card numbers or banking credentials on our servers.</p>
    </div>
  </div>
);

export const TermsPage = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-6">
    <h1 className="text-3xl font-black text-white">Terms & Conditions</h1>
    <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-4 text-xs text-gray-300 leading-relaxed">
      <p>By using the CineBook platform, you agree to comply with our ticketing rules and cinema house policies.</p>
      <h3 className="text-sm font-bold text-white">Cancellation & Refund Policy</h3>
      <p>Tickets once booked can be cancelled up to 2 hours prior to the showtime start. Refunds will be credited to the original payment source within 3–5 business days.</p>
    </div>
  </div>
);
