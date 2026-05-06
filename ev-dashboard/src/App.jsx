import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Charging from './pages/Charging';
import Analytics from './pages/Analytics';
import SessionHistory from './pages/History';
import Admin from './pages/Admin';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';

const IndexRedirect = () => {
  const { user } = useApp();
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<IndexRedirect />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="charging" element={<Charging />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="history" element={<SessionHistory />} />
            <Route path="admin" element={
              <ProtectedRoute requireAdmin={true}>
                <Admin />
              </ProtectedRoute>
            } />
            <Route path="alerts" element={<Alerts />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<IndexRedirect />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
