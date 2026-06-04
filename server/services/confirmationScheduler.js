import { db } from '../config/firebase.js';
import { sendConfirmationMessage } from './smsService.js';

/**
 * Normalize raw appointment time values to a JavaScript Date.
 * Handles both Date instances and Firestore Timestamp objects.
 * @param {*} rawTime
 * @returns {Date}
 */
const normalizeAppointmentTime = (rawTime) => {
  if (rawTime instanceof Date) {
    return rawTime;
  }

  if (rawTime && typeof rawTime.toDate === 'function') {
    return rawTime.toDate();
  }

  const parsed = new Date(rawTime);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid appointmentTime format');
  }

  return parsed;
};

/**
 * Confirmation Scheduler Service
 * Handles sending of appointment confirmation messages immediately after booking
 */

const scheduledConfirmations = new Map();

/**
 * Schedule confirmation message for an appointment
 * @param {string} appointmentId - Appointment ID
 * @param {Object} appointmentData - Appointment data
 * @param {number} delayMs - Delay in milliseconds (default immediate = 0)
 */
export const scheduleConfirmation = (appointmentId, appointmentData, delayMs = 0) => {
  // Clear any existing scheduled confirmation for this appointment
  if (scheduledConfirmations.has(appointmentId)) {
    clearTimeout(scheduledConfirmations.get(appointmentId));
  }

  console.log(
    `⏰ Scheduling confirmation for appointment ${appointmentId} in ${delayMs / 1000} seconds...`
  );

  const timeoutId = setTimeout(async () => {
    try {
      await sendConfirmation(appointmentId, appointmentData);
      scheduledConfirmations.delete(appointmentId);
    } catch (error) {
      console.error(`✗ Error sending confirmation for ${appointmentId}:`, error.message);
      scheduledConfirmations.delete(appointmentId);
    }
  }, delayMs);

  scheduledConfirmations.set(appointmentId, timeoutId);
};

/**
 * Send confirmation message and update appointment status
 * @param {string} appointmentId - Appointment ID
 * @param {Object} appointmentData - Appointment data
 */
const getOrdinalDay = (day) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const remainder = day % 100;
  if (remainder >= 11 && remainder <= 13) {
    return `${day}th`;
  }
  return `${day}${suffixes[day % 10] || 'th'}`;
};

const sendConfirmation = async (appointmentId, appointmentData) => {
  try {
    const customerName = appointmentData.customerName || appointmentData.name || 'Customer';
    const phoneNumber = appointmentData.phoneNumber || appointmentData.phone;
    const appointmentTime = normalizeAppointmentTime(appointmentData.appointmentTime);

    const appointmentDay = getOrdinalDay(appointmentTime.getDate());
    const appointmentMonthYear = appointmentTime.toLocaleString('en-GB', {
      month: 'long',
      year: 'numeric',
    });
    const appointmentTimeString = appointmentTime.toLocaleTimeString('en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const appointmentTimeFormatted = `${appointmentDay} ${appointmentMonthYear} at ${appointmentTimeString}`;

    const appointmentDateString = appointmentTime.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    if (!phoneNumber) {
      throw new Error('Missing phone number for appointment');
    }

    console.log(`📬 Sending confirmation for ${customerName} at ${phoneNumber}`);

    const sendResult = await sendConfirmationMessage(
      phoneNumber,
      customerName,
      appointmentTimeFormatted,
      true,
      {
        '1': appointmentTimeFormatted,
        '2': appointmentTimeString,
        '3': appointmentDateString,
        '4': customerName,
      }
    );

    console.log('✓ Confirmation sent:', sendResult);

    // Update appointment with confirmation status
    await db.collection('appointments').doc(appointmentId).update({
      confirmationSent: true,
      confirmationSentAt: new Date(),
      messageStatus: sendResult.success ? 'sent' : 'failed',
    });

    console.log(`✓ Appointment ${appointmentId} marked as confirmation sent`);
  } catch (error) {
    console.error(`✗ Failed to send confirmation for ${appointmentId}:`, error.message);

    // Update appointment with failure status
    try {
      await db.collection('appointments').doc(appointmentId).update({
        confirmationSent: false,
        messageStatus: 'failed',
      });
    } catch (updateError) {
      console.error('✗ Failed to update confirmation status:', updateError.message);
    }
  }
};

/**
 * Load and schedule confirmations for appointments created before app restart
 */
export const loadPendingConfirmations = async () => {
  try {
    console.log('🔄 Loading pending confirmations...');

    const now = new Date();

    try {
      // Get ALL appointments that haven't been confirmed yet
      // (simpler query to avoid composite index requirement)
      const snapshot = await db
        .collection('appointments')
        .where('confirmationSent', '==', false)
        .get();

      if (snapshot.empty) {
        console.log('   No pending confirmations to load');
        return;
      }

      let scheduledCount = 0;

      snapshot.forEach((doc) => {
        const appointment = doc.data();
        const createdTime = appointment.createdAt.toDate();
        const elapsedMs = now.getTime() - createdTime.getTime();
        const remainingMs = 0;

        // Only reschedule if it was created recently (within last 10 minutes)
        if (elapsedMs < 10 * 60000) {
          scheduleConfirmation(doc.id, appointment, remainingMs);
          scheduledCount++;
        }
      });

      if (scheduledCount > 0) {
        console.log(`✓ Scheduled ${scheduledCount} pending confirmations`);
      } else {
        console.log('   No recently created appointments need confirmation scheduling');
      }
    } catch (firestoreError) {
      if (firestoreError.code === 'FAILED_PRECONDITION') {
        console.log(
          '   ⚠ Firestore index required for pending confirmation queries (this is normal on first run)'
        );
      } else {
        throw firestoreError;
      }
    }
  } catch (error) {
    console.error('✗ Error loading pending confirmations:', error.message);
  }
};

/**
 * Clear all scheduled confirmations (for graceful shutdown)
 */
export const clearAllScheduledConfirmations = () => {
  // Clear all timeouts and reset the scheduled map
  scheduledConfirmations.forEach((timeoutId) => {
    try {
      clearTimeout(timeoutId);
    } catch (err) {
      // ignore individual clear failures
    }
  });
  scheduledConfirmations.clear();
  console.log('🛑 All scheduled confirmations cleared');
};

export default {
  scheduleConfirmation,
  loadPendingConfirmations,
  clearAllScheduledConfirmations,
};
