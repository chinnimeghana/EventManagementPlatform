import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import HomePage from './pages/public/HomePage';
import PublicEventPage from './pages/public/PublicEventPage';
import RegistrationConfirmationPage from './pages/public/RegistrationConfirmationPage';
import OrgSignupPage from './pages/auth/OrgSignupPage';
import OrgLoginPage from './pages/auth/OrgLoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

import DashboardPage from './pages/org/DashboardPage';
import MyEventsPage from './pages/org/MyEventsPage';
import CreateEditEventPage from './pages/org/CreateEditEventPage';
import EventManagePage from './pages/org/EventManagePage';
import ParticipantsPage from './pages/org/ParticipantsPage';
import ProfilePage from './pages/org/ProfilePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/event/:slug" element={<PublicEventPage />} />
            <Route path="/registration/confirmation/:registrationCode" element={<RegistrationConfirmationPage />} />
            <Route path="/signup" element={<OrgSignupPage />} />
            <Route path="/login" element={<OrgLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Route>

          {/* Organization Protected Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredRole="ROLE_ORG">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="events" element={<MyEventsPage />} />
            <Route path="events/new" element={<CreateEditEventPage />} />
            <Route path="events/:eventId" element={<EventManagePage />} />
            <Route path="registrations" element={<ParticipantsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Platform Admin Protected Console */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="ROLE_ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
