import React, { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages - Public
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DonorLoginPage from './pages/auth/DonorLoginPage';
import NgoLoginPage from './pages/auth/NgoLoginPage';
import VolunteerLoginPage from './pages/auth/VolunteerLoginPage';
import RegisterDonorPage from './pages/auth/RegisterDonorPage';
import RegisterNgoPage from './pages/auth/RegisterNgoPage';
import RegisterVolunteerPage from './pages/auth/RegisterVolunteerPage';
import RegisterPage from './pages/RegisterPage';
import FindFoodPage from './pages/FindFoodPage';
import LiveOperationsPage from './pages/LiveOperationsPage';

// Pages - Donor
import DonorDashboard from './pages/donor/DonorDashboard';
import CreateDonationPage from './pages/donor/CreateDonationPage';
import MyDonationsPage from './pages/donor/MyDonationsPage';
import DonorRequestsPage from './pages/donor/DonorRequestsPage';

// Pages - Recipient
import RecipientDashboard from './pages/recipient/RecipientDashboard';
import MyClaimsPage from './pages/recipient/MyClaimsPage';

// Pages - Volunteer
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import AvailableTasksPage from './pages/volunteer/AvailableTasksPage';
import MyTasksPage from './pages/volunteer/MyTasksPage';

// Pages removed for simplified architecture

const roleLoginPath: Record<string, string> = {
  DONOR: '/login/donor',
  RECIPIENT: '/login/ngo',
  VOLUNTEER: '/login/volunteer',
};

const ProtectedRoute = ({ children, role }: { children: ReactNode, role?: string }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token) {
    // Redirect to the role-specific login page
    const loginPath = role ? (roleLoginPath[role] || '/login') : '/login';
    return <Navigate to={loginPath} replace />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};


import { WebSocketProvider } from './websocket/WebSocketProvider';

function App() {
  return (
    <WebSocketProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/donor" element={<RegisterDonorPage />} />
            <Route path="/register/ngo" element={<RegisterNgoPage />} />
            <Route path="/register/volunteer" element={<RegisterVolunteerPage />} />
            <Route path="/find-food" element={<FindFoodPage />} />
          </Route>

          <Route path="/live-operations" element={<LiveOperationsPage />} />

          {/* Standalone full-screen login pages (no nav header) */}
          <Route path="/login/donor" element={<DonorLoginPage />} />
          <Route path="/login/ngo" element={<NgoLoginPage />} />
          <Route path="/login/volunteer" element={<VolunteerLoginPage />} />

          <Route element={<DashboardLayout />}>
            {/* Donor Routes */}
            <Route path="/donor" element={<ProtectedRoute role="DONOR"><Navigate to="/donor/dashboard" replace /></ProtectedRoute>} />
            <Route path="/donor/dashboard" element={<ProtectedRoute role="DONOR"><DonorDashboard /></ProtectedRoute>} />
            <Route path="/donor/donations/new" element={<ProtectedRoute role="DONOR"><CreateDonationPage /></ProtectedRoute>} />
            <Route path="/donor/donations" element={<ProtectedRoute role="DONOR"><MyDonationsPage /></ProtectedRoute>} />
            <Route path="/donor/requests" element={<ProtectedRoute role="DONOR"><DonorRequestsPage /></ProtectedRoute>} />

            {/* Recipient Routes */}
            <Route path="/recipient" element={<ProtectedRoute role="RECIPIENT"><Navigate to="/recipient/dashboard" replace /></ProtectedRoute>} />
            <Route path="/recipient/dashboard" element={<ProtectedRoute role="RECIPIENT"><RecipientDashboard /></ProtectedRoute>} />
            <Route path="/recipient/claims" element={<ProtectedRoute role="RECIPIENT"><MyClaimsPage /></ProtectedRoute>} />

            {/* Volunteer Routes */}
            <Route path="/volunteer" element={<ProtectedRoute role="VOLUNTEER"><Navigate to="/volunteer/dashboard" replace /></ProtectedRoute>} />
            <Route path="/volunteer/dashboard" element={<ProtectedRoute role="VOLUNTEER"><VolunteerDashboard /></ProtectedRoute>} />
            <Route path="/volunteer/tasks" element={<ProtectedRoute role="VOLUNTEER"><AvailableTasksPage /></ProtectedRoute>} />
            <Route path="/volunteer/my-tasks" element={<ProtectedRoute role="VOLUNTEER"><MyTasksPage /></ProtectedRoute>} />

            {/* Admin Routes Removed for Hackathon Simplicity */}
          </Route>
        </Routes>
      </BrowserRouter>
    </WebSocketProvider>
  );
}

export default App;
