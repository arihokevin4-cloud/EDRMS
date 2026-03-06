import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Auth pages
import Landing from './pages/auth/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Dashboards
import DonorDashboard from './pages/donor/DonorDashboard';
import RecipientDashboard from './pages/recipient/RecipientDashboard';
import ClinicianDashboard from './pages/clinician/ClinicianDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Donor pages
import DonorProfileForm from './pages/donor/DonorProfileForm';
import DonorConsentForm from './pages/donor/DonorConsentForm';

// Recipient pages
import RecipientProfileForm from './pages/recipient/RecipientProfileForm';
import RecipientMatchList from './pages/recipient/RecipientMatchList';

// Clinician pages
import ClinicianDonorList from './pages/clinician/ClinicianDonorList';
import ClinicianRecipientList from './pages/clinician/ClinicianRecipientList';
import ClinicianMatchReview from './pages/clinician/ClinicianMatchReview';

// Admin pages
import AdminUserManagement from './pages/admin/AdminUserManagement';
import AdminMatchingConfig from './pages/admin/AdminMatchingConfig';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Landing />} />
        <Route path="/login" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Register />} />

        {/* Donor */}
        <Route path="/donor/dashboard" element={<ProtectedRoute roles={['donor']}><DonorDashboard /></ProtectedRoute>} />
        <Route path="/donor/profile" element={<ProtectedRoute roles={['donor']}><DonorProfileForm /></ProtectedRoute>} />
        <Route path="/donor/consents" element={<ProtectedRoute roles={['donor']}><DonorConsentForm /></ProtectedRoute>} />

        {/* Recipient */}
        <Route path="/recipient/dashboard" element={<ProtectedRoute roles={['recipient']}><RecipientDashboard /></ProtectedRoute>} />
        <Route path="/recipient/profile" element={<ProtectedRoute roles={['recipient']}><RecipientProfileForm /></ProtectedRoute>} />
        <Route path="/recipient/matches" element={<ProtectedRoute roles={['recipient']}><RecipientMatchList /></ProtectedRoute>} />

        {/* Clinician */}
        <Route path="/clinician/dashboard" element={<ProtectedRoute roles={['clinician']}><ClinicianDashboard /></ProtectedRoute>} />
        <Route path="/clinician/donors" element={<ProtectedRoute roles={['clinician', 'admin']}><ClinicianDonorList /></ProtectedRoute>} />
        <Route path="/clinician/recipients" element={<ProtectedRoute roles={['clinician', 'admin']}><ClinicianRecipientList /></ProtectedRoute>} />
        <Route path="/clinician/matches" element={<ProtectedRoute roles={['clinician', 'admin']}><ClinicianMatchReview /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUserManagement /></ProtectedRoute>} />
        <Route path="/admin/matching-config" element={<ProtectedRoute roles={['admin']}><AdminMatchingConfig /></ProtectedRoute>} />
        <Route path="/admin/audit-logs" element={<ProtectedRoute roles={['admin']}><AdminAuditLogs /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
