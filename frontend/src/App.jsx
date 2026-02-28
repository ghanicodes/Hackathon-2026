import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Auth Pages
import Login from './components/Login';
import Signup from './components/Signup';
import ForgetPassword from './components/ForgetPassword';
import OtpVerification from './components/OtpVerification';
import ChangePassword from './components/ChangePassword';

// Dashboards
import PatientDashboard from './components/PatientDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import AdminDashboard from './components/AdminDashboard';
import ReceptionistDashboard from './components/ReceptionistDashboard';

// Components
import Header from './components/Header';

// 404 Page
const NotFound = () => (
  <div style={{ textAlign: 'center', padding: '2rem', marginTop: '2rem' }}>
    <h1>404 - Page Not Found</h1>
    <p>The page you're looking for doesn't exist.</p>
    <a href="/login">Go back to login</a>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgetPassword />} />
          <Route path="/verify-otp" element={<OtpVerification />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* Protected Routes - Patient */}
          <Route
            path="/patient-dashboard"
            element={
              <ProtectedRoute requiredRoles={['PATIENT']}>
                <Header />
                <PatientDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Doctor */}
          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedRoute requiredRoles={['DOCTOR']}>
                <Header />
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Admin */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRoles={['ADMIN']}>
                <Header />
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes - Receptionist */}
          <Route
            path="/receptionist-dashboard"
            element={
              <ProtectedRoute requiredRoles={['RECEPTIONIST']}>
                <Header />
                <ReceptionistDashboard />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;