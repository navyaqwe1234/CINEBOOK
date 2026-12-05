import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { applyCouponSuccess, removeCoupon, resetBookingState } from '../../redux/slices/bookingSlice';
import api from '../../services/api';
import { FALLBACK_POSTER } from '../../utils/media';
import {
  FiCheckCircle,
  FiTag,
  FiLock,
  FiCreditCard,
  FiShield,
  FiAlertCircle,
  FiSmartphone,
  FiGlobe,
  FiBriefcase,
  FiZap,
  FiClock,
} from 'react-icons/fi';
import { IoQrCodeOutline } from 'react-icons/io5';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', icon: FiSmartphone, badge: 'Fastest' },
  { id: 'Card', label: 'Credit / Debit Card', icon: FiCreditCard, badge: 'Visa / MC / RuPay' },
  { id: 'NetBanking', label: 'Net Banking', icon: FiGlobe, badge: 'All Indian Banks' },
  { id: 'Wallet', label: 'Mobile Wallets', icon: FiBriefcase, badge: 'Instant' },
  { id: 'Razorpay', label: 'Razorpay Express', icon: FiZap, badge: 'Gateway' },
];

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];
const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'Yes Bank'];
const WALLETS = ['Amazon Pay', 'Paytm Wallet', 'PhonePe Wallet', 'Mobikwik'];
const QUICK_COUPONS = [
  { code: 'CINEFIRST50', label: '50% OFF (up to ₹150)' },
  { code: 'WEEKEND100', label: '₹100 OFF (min ₹500)' },
  { code: 'BMSUPI20', label: '20% OFF on UPI' },
  { code: 'BLOCKBUSTER75', label: '₹75 OFF (min ₹350)' },
];

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [booking, setBooking] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponStatus, setCouponStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(600);

  // Payment method state
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [upiMode, setUpiMode] = useState('app'); // 'app' | 'id' | 'qr'
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('Amazon Pay');

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/bookings/${bookingId}`);
      setBooking(res.data.booking);
      if (res.data.booking?.couponCode) {
        setCouponCode(res.data.booking.couponCode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyCouponCode = async (codeToApply) => {
    try {
      setCouponStatus({ type: '', message: '' });
      const res = await api.post(`/bookings/${booking._id}/apply-coupon`, {
        code: codeToApply,
      });

      setBooking(res.data.booking);
      if (codeToApply) {
        dispatch(
          applyCouponSuccess({
            couponCode: res.data.couponCode,
            discountAmount: res.data.discountAmount,
          })
        );
        setCouponStatus({ type: 'success', message: res.data.message });
      } else {
        dispatch(removeCoupon());
        setCouponCode('');
        setCouponStatus({ type: '', message: '' });
      }
    } catch (err) {
      setCouponStatus({ type: 'error', message: err.message });
    }
  };

  const handleApplyCouponForm = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    await applyCouponCode(couponCode.trim());
  };

  const fillDemoCard = () => {
    setCardDetails({
      number: '4242 4242 4242 4242',
      name: booking?.user?.name || 'CineBook Member',
      expiry: '12/28',
      cvv: '424',
    });
  };

  const getPaymentDetailsSummary = () => {
    if (selectedMethod === 'UPI') {
      if (upiMode === 'id') {
        if (!upiId.trim() || !upiId.includes('@')) {
          throw new Error('Please enter a valid UPI ID (e.g. yourname@okicici)');
        }
        return `UPI ID (${upiId.trim()})`;
      }
      if (upiMode === 'qr') return 'UPI QR Scan';
      return `${selectedUpiApp} UPI`;
    }

    if (selectedMethod === 'Card') {
      const digits = cardDetails.number.replace(/\s+/g, '');
      if (digits.length < 12) throw new Error('Please enter a valid 16-digit card number (or click Fill Test Card)');
      if (!cardDetails.expiry.trim() || !cardDetails.cvv.trim()) {
        throw new Error('Please enter card expiry (MM/YY) and CVV');
      }
      return `Card ending •••• ${digits.slice(-4)}`;
    }

    if (selectedMethod === 'NetBanking') {
      return `NetBanking - ${selectedBank}`;
    }

    if (selectedMethod === 'Wallet') {
      return `Wallet - ${selectedWallet}`;
    }

    return 'Razorpay Checkout';
  };

  const handleCompletePayment = async () => {
    try {
      setPaymentError('');
      const paymentDetailsText = getPaymentDetailsSummary();
      setPaymentProcessing(true);

      const res = await api.post('/payments/create-order', {
        bookingId: booking._id,
        paymentMethod: selectedMethod,
      });
      const { order, keyId, isLiveGateway } = res.data;

      if (selectedMethod === 'Razorpay' && isLiveGateway && window.Razorpay) {
        const options = {
          key: keyId,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'CineBook Tickets',
          description: `Tickets for ${booking.movie?.title}`,
          order_id: order.id,
          handler: async function (response) {
            try {
              const verifyRes = await api.post('/payments/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: booking._id,
                paymentMethod: 'Razorpay',
                paymentDetails: 'Razorpay Express',
              });
              if (verifyRes.data.success) {
                dispatch(resetBookingState());
                navigate(`/booking-success/${booking._id}`);
              }
            } catch (err) {
              setPaymentError('Payment verification failed');
              setPaymentProcessing(false);
            }
          },
          prefill: {
            name: booking.user?.name || 'Customer',
            email: booking.user?.email || 'customer@example.com',
            contact: booking.user?.phone || '9876543210',
          },
          theme: { color: '#E50914' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        setPaymentProcessing(false);
        return;
      }

      // Simulate brief gateway authorization for realistic BookMyShow checkout feel
      await new Promise((resolve) => setTimeout(resolve, 900));

      const verifyRes = await api.post('/payments/verify', {
        razorpay_order_id: order.id,
        razorpay_payment_id: `pay_${selectedMethod.toLowerCase()}_${Date.now()}`,
        razorpay_signature: 'sig_verified',
        bookingId: booking._id,
        paymentMethod: selectedMethod,
        paymentDetails: paymentDetailsText,
      });

      if (verifyRes.data.success) {
        dispatch(resetBookingState());
        navigate(`/booking-success/${booking._id}`);
      }
    } catch (err) {
      setPaymentError(err.message || 'Payment initiation failed');
      setPaymentProcessing(false);
    }
  };

  if (loading || !booking) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-gray-400 text-xs animate-pulse">
        Loading payment options & order summary...
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6 pb-16">
      {/* Top Security + Timer Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel px-6 py-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
            <FiShield className="w-3.5 h-3.5" /> 256-Bit Encrypted Checkout
          </span>
          <h1 className="text-lg sm:text-xl font-black text-white">Complete Your Payment</h1>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
          <FiClock className="w-4 h-4" />
          <span>Seats held for {mins}:{secs}</span>
        </div>
      </div>

      {paymentError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{paymentError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Ticket Summary + Offers + Payment Options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Movie & Seats Summary */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 flex flex-col sm:flex-row gap-5">
            <img
              src={booking.movie?.posterUrl || FALLBACK_POSTER}
              alt={booking.movie?.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_POSTER;
              }}
              className="w-20 h-28 rounded-2xl object-cover border border-white/10 flex-shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-[#E50914] text-white">
                  BOOKING ID: {booking.bookingId}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  {booking.show?.format || '2D'} • {booking.show?.language || 'Hindi'}
                </span>
              </div>
              <h2 className="text-xl font-black text-white">{booking.movie?.title}</h2>
              <p className="text-xs text-gray-400">{booking.theatre?.name}</p>
              <p className="text-xs text-amber-400 font-semibold">
                {booking.show?.date
                  ? new Date(booking.show.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })
                  : 'Today'}{' '}
                • {booking.show?.startTime}
              </p>
              <p className="text-xs font-bold text-white pt-1">
                Confirmed Seats ({booking.seats?.length}):{' '}
                <span className="text-emerald-400">{booking.seats?.join(', ')}</span>{' '}
                <span className="text-gray-400 font-normal">({booking.seatCategory})</span>
              </p>
            </div>
          </div>

          {/* Unlock Offers / Promo Codes */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
                <FiTag className="text-[#F59E0B]" /> Unlock Offers & Promocodes
              </h3>
              {booking.couponCode && (
                <button
                  type="button"
                  onClick={() => applyCouponCode('')}
                  className="text-[11px] font-bold text-red-400 hover:underline"
                >
                  Remove ({booking.couponCode})
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCouponCode(c.code);
                    applyCouponCode(c.code);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                    booking.couponCode === c.code
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-white/5 border-white/10 text-gray-300 hover:border-amber-500/50 hover:text-amber-300'
                  }`}
                >
                  {c.code} • <span className="font-normal text-gray-400">{c.label}</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleApplyCouponForm} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter promo code (e.g. CINEFIRST50)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 bg-[#0F172A] text-white px-4 py-2.5 rounded-2xl border border-white/10 text-xs focus:outline-none focus:border-[#E50914] uppercase"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors"
              >
                Apply
              </button>
            </form>

            {couponStatus.message && (
              <p
                className={`text-xs flex items-center gap-2 ${
                  couponStatus.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {couponStatus.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />} {couponStatus.message}
              </p>
            )}
          </div>

          {/* BookMyShow-style Payment Options */}
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-5">
            <h3 className="text-base font-black text-white">Choose Payment Option</h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left Sidebar Payment Tabs */}
              <div className="md:col-span-5 space-y-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const active = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedMethod(method.id);
                        setPaymentError('');
                      }}
                      className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#E50914]/15 border-[#E50914] text-white shadow-lg shadow-red-600/10'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-[#E50914]' : 'text-gray-400'}`} />
                        <span className="text-xs font-bold truncate">{method.label}</span>
                      </div>
                      <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/10 text-gray-300 flex-shrink-0">
                        {method.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Payment Method Details Panel */}
              <div className="md:col-span-7 glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
                {selectedMethod === 'UPI' && (
                  <div className="space-y-4">
                    <div className="flex gap-2 border-b border-white/10 pb-3 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setUpiMode('app')}
                        className={`px-3 py-1.5 rounded-xl ${
                          upiMode === 'app' ? 'bg-[#E50914] text-white' : 'bg-white/5 text-gray-400'
                        }`}
                      >
                        UPI Apps
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiMode('id')}
                        className={`px-3 py-1.5 rounded-xl ${
                          upiMode === 'id' ? 'bg-[#E50914] text-white' : 'bg-white/5 text-gray-400'
                        }`}
                      >
                        Enter UPI ID
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiMode('qr')}
                        className={`px-3 py-1.5 rounded-xl ${
                          upiMode === 'qr' ? 'bg-[#E50914] text-white' : 'bg-white/5 text-gray-400'
                        }`}
                      >
                        Scan QR
                      </button>
                    </div>

                    {upiMode === 'app' && (
                      <div className="grid grid-cols-2 gap-2.5">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setSelectedUpiApp(app)}
                            className={`p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between ${
                              selectedUpiApp === app
                                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                                : 'bg-[#0F172A] border-white/10 text-gray-300 hover:border-white/20'
                            }`}
                          >
                            <span>{app}</span>
                            {selectedUpiApp === app && <FiCheckCircle className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                    )}

                    {upiMode === 'id' && (
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-300">
                          Enter your UPI ID / VPA
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. vikas@okicici or 9876543210@ybl"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full bg-[#0F172A] text-white px-4 py-3 rounded-xl border border-white/10 text-xs focus:outline-none focus:border-[#E50914]"
                        />
                        <p className="text-[11px] text-gray-400">
                          A collect request of ₹{booking.grandTotal} will be approved instantly on completion.
                        </p>
                      </div>
                    )}

                    {upiMode === 'qr' && (
                      <div className="text-center space-y-2 py-2">
                        <div className="bg-white p-3 rounded-2xl w-36 h-36 mx-auto flex items-center justify-center border-4 border-[#E50914]">
                          <IoQrCodeOutline className="w-28 h-28 text-black" />
                        </div>
                        <p className="text-xs font-bold text-white">Scan with any UPI App to pay ₹{booking.grandTotal}</p>
                        <p className="text-[11px] text-gray-400">Click Pay button below after scanning</p>
                      </div>
                    )}
                  </div>
                )}

                {selectedMethod === 'Card' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Enter Card Details</span>
                      <button
                        type="button"
                        onClick={fillDemoCard}
                        className="text-[11px] font-bold text-amber-400 hover:underline"
                      >
                        Fill Test Card
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={19}
                      placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Name on Card"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        maxLength={5}
                        placeholder="Expiry (MM/YY)"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
                      />
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="CVV"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="w-full bg-[#0F172A] text-white px-4 py-2.5 rounded-xl border border-white/10 text-xs"
                      />
                    </div>
                  </div>
                )}

                {selectedMethod === 'NetBanking' && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-white block">Select Your Bank</span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between ${
                            selectedBank === bank
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                              : 'bg-[#0F172A] border-white/10 text-gray-300 hover:border-white/20'
                          }`}
                        >
                          <span className="truncate">{bank}</span>
                          {selectedBank === bank && <FiCheckCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedMethod === 'Wallet' && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-white block">Select Mobile Wallet</span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {WALLETS.map((wallet) => (
                        <button
                          key={wallet}
                          type="button"
                          onClick={() => setSelectedWallet(wallet)}
                          className={`p-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between ${
                            selectedWallet === wallet
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                              : 'bg-[#0F172A] border-white/10 text-gray-300 hover:border-white/20'
                          }`}
                        >
                          <span className="truncate">{wallet}</span>
                          {selectedWallet === wallet && <FiCheckCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedMethod === 'Razorpay' && (
                  <div className="space-y-2 text-xs text-gray-300">
                    <p className="font-bold text-white">Razorpay Express Checkout</p>
                    <p>
                      Pay seamlessly using Razorpay’s unified gateway supporting Cards, UPI, EMI, and NetBanking.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Pay Action */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6 h-fit sticky top-24">
          <div className="space-y-4">
            <h3 className="text-base font-black text-white border-b border-white/10 pb-3">Order Summary</h3>

            <div className="space-y-2.5 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Tickets ({booking.seats?.length})</span>
                <span className="font-semibold text-white">₹{booking.subTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Convenience Fee</span>
                <span className="font-semibold text-white">₹{booking.convenienceFee}</span>
              </div>
              <div className="flex justify-between">
                <span>Integrated GST (18%)</span>
                <span className="font-semibold text-white">₹{booking.gst}</span>
              </div>

              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold pt-1">
                  <span>Promo Discount ({booking.couponCode})</span>
                  <span>-₹{booking.discountAmount}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              <span className="text-sm font-bold text-white">Amount Payable</span>
              <span className="text-2xl font-black text-amber-400">₹{booking.grandTotal}</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-gray-300 flex items-center justify-between">
            <span>Selected Method:</span>
            <span className="font-bold text-white">{selectedMethod}</span>
          </div>

          <button
            type="button"
            onClick={handleCompletePayment}
            disabled={paymentProcessing || booking.paymentStatus === 'Paid'}
            className="w-full py-4 rounded-2xl bg-[#E50914] hover:bg-[#b80710] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-red-600/40 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <FiLock className="w-4 h-4" />
            {paymentProcessing
              ? 'Authorizing Payment...'
              : booking.paymentStatus === 'Paid'
              ? 'Already Paid'
              : `Pay ₹${booking.grandTotal} via ${selectedMethod}`}
          </button>

          <p className="text-[10px] text-gray-400 text-center">
            By proceeding, you agree to CineBook’s Terms & Conditions. M-Ticket & QR pass are generated instantly.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
