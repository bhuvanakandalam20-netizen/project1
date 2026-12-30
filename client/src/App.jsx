import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import NewPlanPage from './pages/NewPlanPage';
import PlansLibraryPage from './pages/PlansLibraryPage';
import PlanDetailPage from './pages/PlanDetailPage';
import PitchDeckPage from './pages/PitchDeckPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected SaaS Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new-plan"
        element={
          <ProtectedRoute>
            <NewPlanPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/plans"
        element={
          <ProtectedRoute>
            <PlansLibraryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/plans/:id"
        element={
          <ProtectedRoute>
            <PlanDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/plans/:id/pitch-deck"
        element={
          <ProtectedRoute>
            <PitchDeckPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
