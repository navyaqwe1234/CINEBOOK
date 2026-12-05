const ROW_CATEGORY_MAP = {
  A: 'VIP',
  B: 'Premium',
  C: 'Premium',
  D: 'Premium',
  E: 'Gold',
  F: 'Gold',
  G: 'Silver',
  H: 'Silver',
};

const DEFAULT_PRICES = {
  VIP: 450,
  Premium: 350,
  Gold: 250,
  Silver: 180,
};

const getSeatCategory = (seatCode) => {
  const rowChar = String(seatCode || '').trim().charAt(0).toUpperCase();
  return ROW_CATEGORY_MAP[rowChar] || 'Premium';
};

const getSeatPrice = (seatCode, ticketPrices = {}) => {
  const category = getSeatCategory(seatCode);
  return Number(ticketPrices?.[category] ?? DEFAULT_PRICES[category] ?? 250);
};

const calculateSeatsBreakdown = (seats = [], ticketPrices = {}) => {
  const subTotal = seats.reduce((sum, seat) => sum + getSeatPrice(seat, ticketPrices), 0);
  const categories = [...new Set(seats.map((seat) => getSeatCategory(seat)))];
  const seatCategory = categories.join(', ') || 'Premium';
  const convenienceFee = seats.length > 0 ? 35 : 0;
  const gst = Math.round((subTotal + convenienceFee) * 0.18);

  return {
    subTotal,
    seatCategory,
    convenienceFee,
    gst,
  };
};

module.exports = {
  ROW_CATEGORY_MAP,
  DEFAULT_PRICES,
  getSeatCategory,
  getSeatPrice,
  calculateSeatsBreakdown,
};
