import express from 'express';
import { loadPendingConfirmations } from '../services/confirmationScheduler.js';

const router = express.Router();

// POST /api/admin/reschedule-confirmations
router.post('/reschedule-confirmations', async (req, res, next) => {
  try {
    await loadPendingConfirmations();
    res.status(200).json({ success: true, message: 'Reschedule attempted' });
  } catch (error) {
    next(error);
  }
});

export default router;
