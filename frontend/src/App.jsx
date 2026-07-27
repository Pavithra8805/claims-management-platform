import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import PatientDashboard from './pages/patient/Dashboard';
import SubmitClaim from './pages/patient/SubmitClaim';
import InsurerDashboard from './pages/insurer/Dashboard';
import ClaimReview from './pages/insurer/ClaimReview';
import InsurerClaimsList from './pages/insurer/ClaimsList';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#16161f',
              color: '#f1f0ff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10,
              fontSize: 14,
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/patient/dashboard" element={
            <ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>
          } />
          <Route path="/patient/submit" element={
            <ProtectedRoute role="patient"><SubmitClaim /></ProtectedRoute>
          } />
          <Route path="/insurer/dashboard" element={
            <ProtectedRoute role="insurer"><InsurerDashboard /></ProtectedRoute>
          } />
          <Route path="/insurer/claims" element={
            <ProtectedRoute role="insurer"><InsurerClaimsList /></ProtectedRoute>
          } />
          <Route path="/insurer/claims/:id" element={
            <ProtectedRoute role="insurer"><ClaimReview /></ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
