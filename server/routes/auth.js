import express from 'express';
import { loginAdmin, verifyTokenController } from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Admin login endpoint
 */
router.post('/login', loginAdmin);

/**
 * GET /api/auth/verify
 * Verify current token (requires authentication)
 */
router.get('/verify', verifyToken, verifyTokenController);

export default router;
