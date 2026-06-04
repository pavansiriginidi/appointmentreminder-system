import jwt from 'jsonwebtoken';

/**
 * Admin credentials (in production, this should be in a database)
 * For now, using hardcoded credentials with hashing would be recommended
 */
const ADMIN_USERS = [
  {
    id: 'admin1',
    email: 'admin@example.com',
    password: 'secure_password', // In production, use bcrypt hash
    role: 'admin',
  },
];

/**
 * Login Controller - Authenticate admin users
 */
export const loginAdmin = (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Find admin user
    const adminUser = ADMIN_USERS.find(
      (user) => user.email === email && user.password === password
    );

    if (!adminUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role,
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Return token and user info (without password)
    const { password: _, ...userWithoutPassword } = adminUser;
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again later.',
      error: error.message,
    });
  }
};

/**
 * Verify Token Controller - Check if token is valid
 */
export const verifyTokenController = (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Token is valid',
      user: req.user,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: error.message,
    });
  }
};
