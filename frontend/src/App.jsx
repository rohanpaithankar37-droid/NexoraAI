import { AppProvider } from './context/AppContext';
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { ThemeProvider } from './context/ThemeContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoadingScreen from './components/LoadingScreen';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy loaded pages
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Workspace core modules
const UploadPage = lazy(() => import('./pages/UploadPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const ModelsPage = lazy(() => import('./pages/ModelsPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const PredictionsPage = lazy(() => import('./pages/PredictionsPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const AgentHubPage = lazy(() => import('./pages/AgentHubPage'));

// Placeholder components for future AI phases
const PlaceholderPage = ({ title }) => (
  <div className="space-y-6">
    <div className="glass-card p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50">
      <h1 className="text-xl font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">{title}</h1>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
        This is a placeholder view for the {title} module. Fully protected under Phase 4 configurations.
      </p>
    </div>
  </div>
);

function App() {
  return (
  <Provider store={store}>
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Secure App Shell Routes */}
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/app/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="predictions" element={<PredictionsPage />} />
                <Route path="assistant" element={<AssistantPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="models" element={<ModelsPage />} />
                <Route path="agents" element={<AgentHubPage />} />
                <Route path="history" element={<HistoryPage />} />

                <Route
                  path="datasets"
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Business Analyst']}>
                      <UploadPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="profile" element={<ProfilePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  </Provider>
);
}

export default App;
