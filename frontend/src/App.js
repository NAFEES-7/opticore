import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LandingPage      from './pages/LandingPage';
import EventsPage       from './pages/EventsPage';
import EventDetailPage  from './pages/EventDetailPage';
import StudentLogin     from './pages/student/StudentLogin';
import StudentDashboard from './pages/student/StudentDashboard';
import CollegeLogin     from './pages/college/CollegeLogin';
import CollegeRegister  from './pages/college/CollegeRegister';
import CollegeDashboard from './pages/college/CollegeDashboard';
import AdminLogin       from './pages/admin/AdminLogin';
import AdminDashboard   from './pages/admin/AdminDashboard';

// ─── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { role, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#1a237e', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!role) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// ─── Routes ───────────────────────────────────────────────────────────────────
const AppRoutes = () => {
  const { role, loading } = useAuth();

  // Wait for auth to initialize before rendering routes
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#1a237e', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/"           element={<LandingPage />} />
      <Route path="/events"     element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />

      {/* Auth pages */}
      <Route path="/student/login" element={
        role === 'student' ? <Navigate to="/student/dashboard" replace /> : <StudentLogin />
      } />
      <Route path="/college/login" element={
        role === 'college' ? <Navigate to="/college/dashboard" replace /> :
        role === 'admin'   ? <Navigate to="/admin/dashboard" replace />   :
        <CollegeLogin />
      } />
      <Route path="/college/register" element={<CollegeRegister />} />
      <Route path="/admin/login" element={
        role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <AdminLogin />
      } />

      {/* Protected Dashboards */}
      <Route path="/student/dashboard" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      } />
      <Route path="/college/dashboard" element={
        <ProtectedRoute allowedRoles={['college']}>
          <CollegeDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Short redirects */}
      <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
      <Route path="/college" element={<Navigate to="/college/dashboard" replace />} />
      <Route path="/admin"   element={<Navigate to="/admin/dashboard"   replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '14px', fontWeight: 500 },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
