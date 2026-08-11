import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute - Guards routes based on user role
 */
export function ProtectedRoute({ children, requiredRole = 'admin' }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F7F7F8] dark:bg-[#202123]">
        <div className="text-center">
          <div className="mb-4 animate-spin">
            <div className="h-8 w-8 rounded-full border-4 border-[#E5E7EB] border-t-[#10A37F]"></div>
          </div>
          <p className="text-[#6B7280]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ message: 'Please login as administrator.' }} />;
  }

  if (requiredRole === 'admin' && !isAdmin()) {
    return <Navigate to="/login" replace state={{ message: 'Please login as administrator.' }} />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  requiredRole: PropTypes.string,
};
