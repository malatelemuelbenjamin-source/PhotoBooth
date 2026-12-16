import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Settings from './pages/Settings';
import ModulePlaceholder from './pages/ModulePlaceholder';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={<Setup />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/users" element={<Users />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/photobooth" element={<ModulePlaceholder name="Photobooth" />} />
              <Route path="/design-studio" element={<ModulePlaceholder name="Design Studio" />} />
              <Route path="/events" element={<ModulePlaceholder name="Events" />} />
              <Route path="/gallery" element={<ModulePlaceholder name="Gallery" />} />
              <Route path="/printing" element={<ModulePlaceholder name="Printing" />} />
              <Route path="/qr-connect" element={<ModulePlaceholder name="QR Connect" />} />
              <Route path="/sales-reports" element={<ModulePlaceholder name="Sales & Reports" />} />
              <Route path="/templates" element={<ModulePlaceholder name="Templates" />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
