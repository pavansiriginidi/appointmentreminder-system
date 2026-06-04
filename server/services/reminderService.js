import cron from 'node-cron';
import { db } from '../config/firebase.js';
import { sendReminderMessage } from './smsService.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Reminder Service - Handles automated appointment reminders
 */

let reminderJob = null;

const getReminderAdvanceMs = () => {
  const configured = parseInt(process.env.REMINDER_ADVANCE_TIME, 10);
  return Number.isFinite(configured) && configured > 0 ? configured : 60 * 60000;
};

const getReminderCheckInterval = () => {
  const configured = parseInt(process.env.REMINDER_CHECK_INTERVAL, 10);
  return Number.isFinite(configured) && configured > 0 ? configured : 60 * 1000;
};

/**
 * Check for appointments that need reminders
 * Sends reminder if appointment is within the configured advance window
 */
const checkAndSendReminders = async () => {
  try {
    const now = new Date();
    const advanceMs = getReminderAdvanceMs();
    const checkTime = new Date(now.getTime() + advanceMs);

    console.log(`🔔 Checking for appointments needing reminders... (${now.toISOString()})`);
    console.log(`   Looking for appointments between now and ${checkTime.toISOString()}`);

    // Query appointments that are scheduled between now and now + advance window
    const appointmentsSnapshot = await db.collection('appointments')
      .where('appointmentTime', '>=', now)
      .where('appointmentTime', '<=', checkTime)
      .get();

    if (appointmentsSnapshot.empty) {
      console.log('   No appointments need reminders at this time');
      return;
    }

    const appointments = appointmentsSnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter(
        (appointment) =>
          appointment.status === 'confirmed' &&
          appointment.reminderSent === false
      );

    if (appointments.length === 0) {
      console.log('   No appointments need reminders after filtering status/reminderSent');
      return;
    }

    console.log(`   Found ${appointments.length} appointment(s) to send reminders for`);

    // Send reminders for each appointment
    for (const appointment of appointments) {
      try {
        const useWhatsApp = process.env.USE_WHATSAPP === 'true';
        const phone = appointment.phoneNumber || appointment.phone;
        const name = appointment.customerName || appointment.name || 'Customer';
        const appointmentTimeValue = appointment.appointmentTime;
        if (!phone) {
          throw new Error('Missing phone number for appointment');
        }
        await sendReminderMessage(phone, name, appointmentTimeValue, useWhatsApp);

        // Update appointment to mark reminder as sent
        await db.collection('appointments').doc(appointment.id).update({
          reminderSent: true,
          reminderSentAt: new Date(),
        });

        console.log(`   ✓ Reminder sent for appointment: ${name}`);
      } catch (error) {
        console.error(
          `   ✗ Failed to send reminder for appointment ${appointment.id}: ${error.message}`
        );
        // Continue processing other appointments even if one fails
      }
    }
  } catch (error) {
    console.error('✗ Error in checkAndSendReminders:', error.message);
  }
};

/**
 * Start the reminder scheduler
 * Runs on a regular interval and checks for reminders within the configured advance window
 */
export const startReminderScheduler = () => {
  if (reminderJob) {
    console.warn('⚠ Reminder scheduler is already running');
    return;
  }

  const checkIntervalMs = getReminderCheckInterval();
  const taskSchedule = checkIntervalMs === 60000 ? '* * * * *' : `*/${Math.max(1, Math.floor(checkIntervalMs / 60000))} * * * *`;

  reminderJob = cron.schedule(taskSchedule, checkAndSendReminders);

  console.log('✓ Appointment reminder scheduler started');
  console.log(`  (Checks every ${checkIntervalMs / 1000} seconds, sends reminders for appointments within the next ${getReminderAdvanceMs() / 60000} minutes)`);
};

/**
 * Stop the reminder scheduler
 */
export const stopReminderScheduler = () => {
  if (reminderJob) {
    reminderJob.stop();
    reminderJob = null;
    console.log('✓ Appointment reminder scheduler stopped');
  }
};

/**
 * Manual trigger for testing
 * Sends reminders immediately for all qualifying appointments
 */
export const triggerReminderCheck = async () => {
  console.log('⏱ Manual reminder check triggered');
  await checkAndSendReminders();
};

/**
 * Get scheduler status
 */
export const getSchedulerStatus = () => {
  return {
    running: reminderJob !== null,
    advanceTimeMs: getReminderAdvanceMs(),
    checkIntervalMs: getReminderCheckInterval(),
  };
};

export default {
  startReminderScheduler,
  stopReminderScheduler,
  triggerReminderCheck,
  getSchedulerStatus,
};
