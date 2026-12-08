import { Routes, Route } from 'react-router-dom';
import { SiteLayout } from './layouts/SiteLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { HomePage } from './pages/HomePage';
import { FarmPage } from './pages/FarmPage';
import { NearbyGuidePage } from './pages/NearbyGuidePage';
import { CottagesPage } from './pages/CottagesPage';
import { CottageDetailPage } from './pages/CottageDetailPage';
import { ExperienceDetailPage } from './pages/ExperienceDetailPage';
import { BookingSuccessPage } from './pages/BookingSuccessPage';
import { BookingCancelPage } from './pages/BookingCancelPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminCottagesPage } from './pages/admin/AdminCottagesPage';
import { RequireAdmin } from './components/RequireAdmin';
import { AdminLoginRoute } from './components/AdminLoginRoute';
import { Navigate } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="farm" element={<FarmPage />} />
        <Route path="nearby" element={<NearbyGuidePage />} />
        <Route path="cottages" element={<CottagesPage />} />
        <Route path="cottages/:slug" element={<CottageDetailPage />} />
        <Route path="experiences/:slug" element={<ExperienceDetailPage />} />
        <Route path="booking/success" element={<BookingSuccessPage />} />
        <Route path="booking/cancel" element={<BookingCancelPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="sign-up" element={<SignUpPage />} />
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
          <Route path="cottages" element={<AdminCottagesPage />} />
        </Route>
      </Route>
      </Routes>
    </>
  );
}