import { Routes, Route } from 'react-router-dom';
import { SiteLayout } from './layouts/SiteLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { HomePage } from './pages/HomePage';
import { FarmPage } from './pages/FarmPage';
import { MashpiResortPage } from './pages/MashpiResortPage';
import { NearbyGuidePage } from './pages/NearbyGuidePage';
import { MapsNearbyPage } from './pages/MapsNearbyPage';
import { CottagesPage } from './pages/CottagesPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { CottageDetailPage } from './pages/CottageDetailPage';
import { RequestToBookPage } from './pages/RequestToBookPage';
import { ExperienceDetailPage } from './pages/ExperienceDetailPage';
import { BookingSuccessPage } from './pages/BookingSuccessPage';
import { BookingCancelPage } from './pages/BookingCancelPage';
import { CancellationRefundPage } from './pages/CancellationRefundPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { GuestAccountPage } from './pages/GuestAccountPage';
import { RequireGuestSignIn } from './components/RequireGuestSignIn';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminBookingManagePage } from './pages/admin/AdminBookingManagePage';
import { AdminCottagesPage } from './pages/admin/AdminCottagesPage';
import { AdminCottagePhotoTourPage } from './pages/admin/AdminCottagePhotoTourPage';
import { AdminHomePage } from './pages/admin/AdminHomePage';
import { RequireAdmin } from './components/RequireAdmin';
import { AdminLoginRoute } from './components/AdminLoginRoute';
import { Navigate } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { VideoResourceHints } from './components/VideoResourceHints';

export default function App() {
  return (
    <>
      <VideoResourceHints />
      <ScrollToTop />
      <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="farm" element={<FarmPage />} />
        <Route path="resort" element={<MashpiResortPage />} />
        <Route path="nearby" element={<NearbyGuidePage />} />
        <Route path="maps-nearby" element={<MapsNearbyPage />} />
        <Route path="cottages" element={<CottagesPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="cottages/:slug/book" element={<RequestToBookPage />} />
        <Route path="cottages/:slug" element={<CottageDetailPage />} />
        <Route path="experiences/:slug" element={<ExperienceDetailPage />} />
        <Route path="booking/success" element={<BookingSuccessPage />} />
        <Route path="booking/cancel" element={<BookingCancelPage />} />
        <Route path="cancellation-refund" element={<CancellationRefundPage />} />
        <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="sign-up" element={<SignUpPage />} />
        <Route
          path="account"
          element={
            <RequireGuestSignIn>
              <GuestAccountPage />
            </RequireGuestSignIn>
          }
        />
      </Route>
      <Route path="admin">
        <Route index element={<AdminLoginRoute />} />
        <Route path="login" element={<Navigate to="/admin" replace />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="bookings/:bookingId" element={<AdminBookingManagePage />} />
          <Route path="home" element={<AdminHomePage />} />
          <Route path="cottages" element={<AdminCottagesPage />} />
          <Route path="cottages/:cottageId/photo-tour" element={<AdminCottagePhotoTourPage />} />
        </Route>
      </Route>
      </Routes>
    </>
  );
}