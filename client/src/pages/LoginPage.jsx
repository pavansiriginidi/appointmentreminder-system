import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Lock, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Login Page - Admin authentication
 */
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // If already logged in as admin, redirect to dashboard
  if (isAdmin()) {
    navigate('/admin/dashboard');
    return null;
  }

  const redirectedMessage = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login successful!');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F7F8] to-[#EFEFEF] dark:from-[#202123] dark:to-[#1A1B1F] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-[1.5rem] border border-[#E5E7EB] bg-white p-8 shadow-lg dark:border-[#333] dark:bg-[#2A2B32]"
      >
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 text-4xl">🔐</div>
          <h1 className="text-2xl font-bold text-[#111827] dark:text-white">Admin Login</h1>
          <p className="mt-2 text-sm text-[#6B7280]">Enter your credentials to access the admin dashboard</p>
        </div>

        {/* Form */}
        {redirectedMessage ? (
          <div className="mb-4 rounded-lg bg-[#FEF3C7] p-3 text-sm font-semibold text-[#92400E]">{redirectedMessage}</div>
        ) : null}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#111827] dark:text-white mb-2">
              <Mail className="h-4 w-4 text-[#10A37F]" />
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[#111827] placeholder-[#9CA3AF] focus:border-[#10A37F] focus:outline-none focus:ring-2 focus:ring-[#10A37F] focus:ring-opacity-20 dark:border-[#333] dark:bg-[#1F2128] dark:text-white dark:placeholder-[#6B7280]"
              disabled={loading}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#111827] dark:text-white mb-2">
              <Lock className="h-4 w-4 text-[#10A37F]" />
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-[#111827] placeholder-[#9CA3AF] focus:border-[#10A37F] focus:outline-none focus:ring-2 focus:ring-[#10A37F] focus:ring-opacity-20 dark:border-[#333] dark:bg-[#1F2128] dark:text-white dark:placeholder-[#6B7280]"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white"
                disabled={loading}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full rounded-lg bg-[#10A37F] px-4 py-3 font-semibold text-white transition-all hover:bg-[#0E906F] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </motion.button>
        </form>

        {/* Back Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-[#6B7280]">
            Not an admin?{' '}
            <a href="/" className="font-semibold text-[#10A37F] hover:underline">
              Book an appointment
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default LoginPage;
