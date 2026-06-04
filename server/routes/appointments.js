import express from 'express';
import { body, validationResult } from 'express-validator';
import * as appointmentController from '../controllers/appointmentController.js';
import { AppError } from '../middleware/errorHandler.js';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * Validation middleware
 */
const validateAppointment = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((value) => {
      const cleaned = value.replace(/[^\d+]/g, '');
      const valid10 = /^[6-9]\d{9}$/.test(cleaned);
      const valid91 = /^\+91[6-9]\d{9}$/.test(cleaned);
      const validCountryPrefix = /^91[6-9]\d{9}$/.test(cleaned);
      if (valid10 || valid91 || validCountryPrefix) {
        return true;
      }
      throw new Error('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.');
    })
    .customSanitizer((value) => value.replace(/[^\d+]/g, '')),
  body('appointmentTime')
    .notEmpty()
    .withMessage('Appointment time is required')
    .isISO8601()
    .withMessage('Invalid date format')
    .custom((value) => {
      const appointmentDate = new Date(value);
      const now = new Date();
      if (appointmentDate <= now) {
        throw new Error('Appointment time must be in the future');
      }
      return true;
    }),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters'),
];

/**
 * Middleware to handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    });
  }
  next();
};

/**
 * Routes
 */

// POST - Create new appointment
router.post('/', validateAppointment, handleValidationErrors, appointmentController.createAppointment);

// GET - Get available slots for a date
router.get('/availability', appointmentController.getAvailability);

// GET - Get current user's appointments (public list for users)
router.get('/my-appointments', appointmentController.getUserAppointments);

// GET - Get message history (admin only)
router.get('/message-history', verifyToken, requireAdmin, appointmentController.getMessageHistory);

// GET - Get all appointments (admin only)
router.get('/', verifyToken, requireAdmin, appointmentController.getAllAppointments);

// GET - Search appointments (admin only)
router.get('/search', verifyToken, requireAdmin, appointmentController.searchAppointments);

// GET - Get upcoming appointments (24 hours) (admin only)
router.get('/upcoming/today', verifyToken, requireAdmin, appointmentController.getUpcomingAppointments);

// GET - Get appointment by ID (admin only)
router.get('/:id', verifyToken, requireAdmin, appointmentController.getAppointmentById);

// PUT - Update appointment (admin only)
router.put(
  '/:id',
  verifyToken,
  requireAdmin,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('phone')
      .optional()
      .trim()
      .custom((value) => {
        const cleaned = value.replace(/[^\d+]/g, '');
        const valid10 = /^[6-9]\d{9}$/.test(cleaned);
        const valid91 = /^\+91[6-9]\d{9}$/.test(cleaned);
        const validCountryPrefix = /^91[6-9]\d{9}$/.test(cleaned);
        if (valid10 || valid91 || validCountryPrefix) {
          return true;
        }
        throw new Error('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.');
      })
      .customSanitizer((value) => value.replace(/[^\d+]/g, '')),
    body('appointmentTime')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format'),
    body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters'),
  ],
  handleValidationErrors,
  appointmentController.updateAppointment
);

// POST - Cancel appointment (admin only)
router.post('/:id/cancel', verifyToken, requireAdmin, appointmentController.cancelAppointment);

// DELETE - Remove appointment record (admin only)
router.delete('/:id', verifyToken, requireAdmin, appointmentController.deleteAppointment);

export default router;
