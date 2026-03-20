import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import TeacherDashboard from './pages/TeacherDashboard';
import ParentDashboard from './pages/ParentDashboard';
import StudentDetailPage from './pages/StudentDetailPage';
import ClassroomView from './pages/ClassroomView';
import AdminDashboard from './pages/AdminDashboard';

// ------------------------------------
// SAFE PROTECTED ROUTE (NO CRASH)
// ------------------------------------
function ProtectedRoute({ children, role }) {
  const auth = useAuth();

  // 🛡️ HARD SAFETY
  if (!auth) {
    console.error('AuthContext is undefined');
    return <Navigate to="/login" replace />;
  }

  const { isAuthenticated, user, loading } = auth;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role) {
    const roles = Array.isArray(role) ? role : [role];
    if (!roles.includes(user?.role)) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ROOT */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* AUTH */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* TEACHER */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/classroom"
          element={
            <ProtectedRoute role="teacher">
              <ClassroomView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/:studentId"
          element={
            <ProtectedRoute role={["teacher", "admin"]}>
              <StudentDetailPage />
            </ProtectedRoute>
          }
        />

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* PARENT */}
        <Route
          path="/parent"
          element={
            <ProtectedRoute role="parent">
              <ParentDashboard />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
