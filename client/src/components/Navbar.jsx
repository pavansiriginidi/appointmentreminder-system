import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Bookmark, HelpCircle } from 'lucide-react';
import './Navbar.css';

/**
 * Navbar Component
 */
function Navbar() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">📅</span>
          Appointment Reminder
        </Link>
        <ul className="navbar-menu">
          <li className="navbar-item">
            <Link to="/" className="navbar-link">
              Book Appointment
            </Link>
          </li>

          {isAdmin() && (
            <>
              <li className="navbar-item">
                <Link to="/dashboard" className="navbar-link">
                  <LayoutDashboard className="inline mr-1 h-4 w-4" />
                  Dashboard
                </Link>
              </li>
            </>
          )}

          <li className="navbar-item">
            <Link to="/my-appointments" className="navbar-link">
              <Bookmark className="inline mr-1 h-4 w-4" />
              Appointments
            </Link>
          </li>
          <li className="navbar-item">
            <Link to="/support" className="navbar-link">
              <HelpCircle className="inline mr-1 h-4 w-4" />
              Support
            </Link>
          </li>

          {user && (
            <li className="navbar-item user-section">
              <div className="flex items-center gap-3">
                <div className="user-info">
                  <div className="user-email">{user.email}</div>
                  <div className={`user-badge ${isAdmin() ? 'admin-badge' : 'user-badge'}`}>
                    {isAdmin() ? '🔑 ADMIN' : '👤 USER'}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="logout-btn"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </li>
          )}

          {!user && (
            <li className="navbar-item">
              <Link to="/login" className="navbar-link admin-login-link">
                🔐 Admin Login
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
