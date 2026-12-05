import React, { useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMovies } from './redux/slices/movieSlice';
import { fetchCities } from './redux/slices/citySlice';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CityModal from './components/layout/CityModal';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage from './pages/movies/HomePage';
import MoviesPage from './pages/movies/MoviesPage';
import MovieDetailsPage from './pages/movies/MovieDetailsPage';

import ShowsPage from './pages/booking/ShowsPage';
import SeatPickerPage from './pages/booking/SeatPickerPage';
import PaymentPage from './pages/booking/PaymentPage';
import BookingSuccessPage from './pages/booking/BookingSuccessPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ProfilePage from './pages/user/ProfilePage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';

import AboutPage from './pages/info/AboutPage';
import ContactPage from './pages/info/ContactPage';
import FaqPage from './pages/info/FaqPage';
import { PrivacyPage, TermsPage } from './pages/info/LegalPage';
import NotFoundPage from './pages/info/NotFoundPage';

const AUTH_ROUTES = ['/login', '/register', '/forgot-password'];

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMovies());
      dispatch(fetchCities());
    }
  }, [dispatch, isAuthenticated]);

  const isAuthScreen = !isAuthenticated || AUTH_ROUTES.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-white selection:bg-[#E50914] selection:text-white">
      {/* Global Navbar (hidden on Login / Auth screens) */}
      {!isAuthScreen && <Navbar />}

      {/* Global City Selector Modal */}
      {!isAuthScreen && <CityModal />}

      {/* Main Content Area */}
      <main className="flex-1">
        <Routes>
          {/* Auth Routes (Public) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Movies & Discovery Routes (Protected: Login first, then Home) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/movies"
            element={
              <ProtectedRoute>
                <MoviesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/movies/:id"
            element={
              <ProtectedRoute>
                <MovieDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/offers"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/theatres"
            element={
              <ProtectedRoute>
                <MoviesPage />
              </ProtectedRoute>
            }
          />

          {/* Booking & Showtimes Routes */}
          <Route
            path="/shows"
            element={
              <ProtectedRoute>
                <ShowsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shows/:id/seats"
            element={
              <ProtectedRoute>
                <SeatPickerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/:bookingId"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking-success/:bookingId"
            element={
              <ProtectedRoute>
                <BookingSuccessPage />
              </ProtectedRoute>
            }
          />

          {/* User Protected Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Control Center Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Informational & Legal Routes */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Catch All Route */}
          <Route path="*" element={isAuthenticated ? <NotFoundPage /> : <Navigate to="/login" replace />} />
        </Routes>
      </main>

      {/* Global Footer (hidden on Login / Auth screens) */}
      {!isAuthScreen && <Footer />}
    </div>
  );
}

export default App;
