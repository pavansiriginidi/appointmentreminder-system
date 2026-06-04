import Dashboard from '../components/Dashboard';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Dashboard Page Component
 */
function DashboardPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // If admin is not logged in, redirect to login with message
    if (!isAdmin()) {
      navigate('/login', { state: { message: 'Please login as administrator.' } });
    }
  }, [isAdmin, navigate, location]);

  return (
    <main className="dashboard-page">
      <Dashboard />
    </main>
  );
}

export default DashboardPage;
