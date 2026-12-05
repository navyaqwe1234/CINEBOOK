const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  CITIES,
  MOVIES,
  THEATRES,
  SCREENS,
  COUPONS,
  INITIAL_REVIEWS,
  buildInitialUsers,
  generateShowsForWindow,
} = require('../data/seedData');

// Stored outside backend/ so nodemon never restarts when bookings/payments are written
const DB_FILE = path.join(__dirname, '..', '..', '.cinebook-data', 'db.json');
const LEGACY_DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

let store = null;

const newId = () => crypto.randomBytes(12).toString('hex');

const sameId = (a, b) => String(a || '') === String(b || '');

const saveStore = () => {
  if (!store) return;
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.error('[LocalDB] Failed to persist db.json:', err.message);
  }
};

const ensureFreshShows = (data) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const hasTodayShows = (data.shows || []).some(
    (s) => String(s.date || '').split('T')[0] === todayStr
  );
  if (!hasTodayShows || (data.shows || []).length === 0) {
    data.shows = generateShowsForWindow(data.movies, data.theatres, data.screens);
    return true;
  }
  return false;
};

const needsSeedUpgrade = (parsed) => {
  if (!parsed?.theatres || parsed.theatres.length < THEATRES.length) return true;
  if (!parsed?.movies || parsed.movies.some((m) => String(m.posterUrl || '').includes('unsplash'))) return true;
  return false;
};

const createSeedStore = () => ({
  users: buildInitialUsers(),
  cities: [...CITIES],
  movies: [...MOVIES],
  theatres: [...THEATRES],
  screens: [...SCREENS],
  shows: generateShowsForWindow(MOVIES, THEATRES, SCREENS),
  coupons: [...COUPONS],
  bookings: [],
  payments: [],
  reviews: [...INITIAL_REVIEWS],
  otps: [],
});

const resetStore = () => {
  store = createSeedStore();
  saveStore();
  if (fs.existsSync(LEGACY_DB_FILE)) {
    try {
      fs.unlinkSync(LEGACY_DB_FILE);
    } catch (_) {}
  }
  return store;
};

const init = () => {
  if (store) return store;

  // Migrate legacy backend/data/db.json if present and new path doesn't exist yet
  if (!fs.existsSync(DB_FILE) && fs.existsSync(LEGACY_DB_FILE)) {
    try {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
      fs.copyFileSync(LEGACY_DB_FILE, DB_FILE);
      fs.unlinkSync(LEGACY_DB_FILE);
    } catch (_) {}
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (!needsSeedUpgrade(parsed)) {
        store = {
          users: parsed.users || buildInitialUsers(),
          cities: parsed.cities?.length ? parsed.cities : [...CITIES],
          movies: parsed.movies?.length ? parsed.movies : [...MOVIES],
          theatres: parsed.theatres?.length ? parsed.theatres : [...THEATRES],
          screens: parsed.screens?.length ? parsed.screens : [...SCREENS],
          shows: parsed.shows || [],
          coupons: parsed.coupons?.length ? parsed.coupons : [...COUPONS],
          bookings: parsed.bookings || [],
          payments: parsed.payments || [],
          reviews: parsed.reviews || [...INITIAL_REVIEWS],
          otps: parsed.otps || [],
        };

        if (ensureFreshShows(store)) {
          saveStore();
        }
        return store;
      }
      console.log('[LocalDB] Upgrading db.json to latest BookMyShow catalog & 72 Indian theatres...');
    } catch (err) {
      console.warn('[LocalDB] Corrupted db.json, recreating seed store:', err.message);
    }
  }

  store = createSeedStore();
  saveStore();
  return store;
};

const getStore = () => init();

const populateShow = (show) => {
  if (!show) return null;
  const db = getStore();
  const movie = db.movies.find((m) => sameId(m._id, show.movie)) || null;
  const theatreRaw = db.theatres.find((t) => sameId(t._id, show.theatre)) || null;
  const city = theatreRaw ? db.cities.find((c) => sameId(c._id, theatreRaw.city)) || null : null;
  const theatre = theatreRaw ? { ...theatreRaw, city } : null;
  const screen = db.screens.find((sc) => sameId(sc._id, show.screen)) || null;

  return {
    ...show,
    movie,
    theatre,
    screen,
  };
};

const populateBooking = (booking) => {
  if (!booking) return null;
  const db = getStore();
  const movie = db.movies.find((m) => sameId(m._id, booking.movie)) || null;
  const theatre = db.theatres.find((t) => sameId(t._id, booking.theatre)) || null;
  const show = db.shows.find((s) => sameId(s._id, booking.show)) || null;
  const userRaw = db.users.find((u) => sameId(u._id, booking.user)) || null;
  const user = userRaw
    ? { _id: userRaw._id, name: userRaw.name, email: userRaw.email, phone: userRaw.phone }
    : null;

  return {
    ...booking,
    movie,
    theatre,
    show,
    user,
  };
};

module.exports = {
  init,
  getStore,
  saveStore,
  resetStore,
  newId,
  sameId,
  populateShow,
  populateBooking,
};
