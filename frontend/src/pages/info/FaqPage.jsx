import React, { useState } from 'react';
import { FiChevronDown, FiHelpCircle } from 'react-icons/fi';

const FAQS = [
  {
    q: 'How do I book a movie ticket on CineBook?',
    a: 'Simply select your city, choose your movie, pick your preferred showtime and cinema, select your seats on our interactive grid, apply promo coupons, and complete payment securely via Razorpay.',
  },
  {
    q: 'What is M-Ticket / Digital QR Entry?',
    a: 'M-Ticket allows you to enter the cinema directly by showing the scannable QR Code on your mobile screen at the cinema entrance. No physical printout is required!',
  },
  {
    q: 'Can I cancel my booking and get a refund?',
    a: 'Yes! Bookings can be cancelled up to 2 hours prior to the showtime from your "My Bookings" page. Refunds are processed automatically back to your payment source.',
  },
  {
    q: 'How many seats can I book in a single order?',
    a: 'You can book up to 10 seats in a single transaction.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'We support all major payment methods via Razorpay: Credit Cards, Debit Cards, NetBanking, UPI (Google Pay, PhonePe, Paytm), and Razorpay Wallets.',
  },
];

const FaqPage = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white flex items-center justify-center gap-2">
          <FiHelpCircle className="text-[#E50914]" /> Frequently Asked Questions
        </h1>
        <p className="text-xs text-gray-400">Everything you need to know about CineBook movie tickets & payments</p>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className="glass-card rounded-2xl border border-white/10 overflow-hidden transition-all">
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-[#E50914] transition-colors"
              >
                <span>{faq.q}</span>
                <FiChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180 text-[#E50914]' : 'text-gray-400'}`} />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-xs text-gray-300 border-t border-white/5 pt-3 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FaqPage;
