import dotenv from 'dotenv';
import { sendSMS as sendTwilioSMS, sendWhatsAppTemplate, sendWhatsAppText } from './twilioService.js';

dotenv.config();

/**
 * SMS Service wrapper for Twilio and fallback simulation
 */

export const sendSMS = async (phoneNumber, message) => {
  try {
    const result = await sendTwilioSMS(phoneNumber, message);
    return result;
  } catch (error) {
    console.error('✗ SMS sending error:', {
      code: error.code,
      message: error.message,
      status: error.status,
      moreInfo: error.moreInfo,
      to: phoneNumber,
    });
    throw new Error(`Failed to send SMS: ${error.message}${error.code ? ` (Twilio code: ${error.code})` : ''}`);
  }
};

export const sendWhatsApp = async (phoneNumber, message) => {
  try {
    const result = await sendWhatsAppText(phoneNumber, message);
    return result;
  } catch (error) {
    console.error('✗ WhatsApp sending error:', {
      code: error.code,
      message: error.message,
      status: error.status,
      moreInfo: error.moreInfo,
      to: phoneNumber,
    });
    throw new Error(`Failed to send WhatsApp message: ${error.message}${error.code ? ` (Twilio code: ${error.code})` : ''}`);
  }
};

/**
 * Send Appointment Confirmation Message
 * @param {string} phoneNumber - Customer phone number
 * @param {string} customerName - Customer name
 * @param {string} appointmentTime - Appointment time (formatted string)
 * @param {boolean} useWhatsApp - Use WhatsApp instead of SMS
 * @param {Object} contentVariables - Twilio template variables
 * @returns {Promise<Object>}
 */
export const sendConfirmationMessage = async (
  phoneNumber,
  customerName,
  appointmentTime,
  useWhatsApp = false,
  contentVariables = {}
) => {
  const message = `Hi ${customerName},\n\nYour appointment is confirmed for ${appointmentTime}.\n\nThank you for choosing our service.`;
  const useTemplate = process.env.USE_WHATSAPP_TEMPLATE === 'true' && Boolean(process.env.TWILIO_CONTENT_SID);

  if (useWhatsApp) {
    if (useTemplate) {
      try {
        return await sendWhatsAppTemplate(phoneNumber, contentVariables);
      } catch (error) {
        console.warn('⚠ WhatsApp template send failed, falling back to plain text:', error.message);
        return sendWhatsApp(phoneNumber, message);
      }
    }
    return sendWhatsApp(phoneNumber, message);
  }
  return sendSMS(phoneNumber, message);
};

/**
 * Send Appointment Reminder Message
 * @param {string} phoneNumber - Customer phone number
 * @param {string} customerName - Customer name
 * @param {boolean} useWhatsApp - Use WhatsApp instead of SMS
 * @returns {Promise<Object>}
 */
const normalizeDateValue = (rawValue) => {
  if (rawValue instanceof Date) {
    return rawValue;
  }
  if (rawValue && typeof rawValue.toDate === 'function') {
    return rawValue.toDate();
  }
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid appointmentTime format for reminder message');
  }
  return date;
};

export const sendReminderMessage = async (
  phoneNumber,
  customerName,
  appointmentTime,
  useWhatsApp = false
) => {
  const normalizedAppointmentTime = normalizeDateValue(appointmentTime);
  const appointmentTimeString = normalizedAppointmentTime.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const message = `Hi ${customerName},\n\nReminder: Your appointment is scheduled for ${appointmentTimeString}, and this message has been sent 1 hour before your appointment.\n\nWe look forward to seeing you!`;

  if (useWhatsApp) {
    return sendWhatsApp(phoneNumber, message);
  }
  return sendSMS(phoneNumber, message);
};

/**
 * Send Cancellation Message
 * @param {string} phoneNumber - Customer phone number
 * @param {string} customerName - Customer name
 * @param {boolean} useWhatsApp - Use WhatsApp instead of SMS
 * @returns {Promise<Object>}
 */
export const sendCancellationMessage = async (phoneNumber, customerName, useWhatsApp = false) => {
  const message = `Hi ${customerName},\n\nYour appointment has been cancelled.\n\nIf you have any questions, please contact us.`;

  if (useWhatsApp) {
    return sendWhatsApp(phoneNumber, message);
  }
  return sendSMS(phoneNumber, message);
};

export const sendRescheduleMessage = async (
  phoneNumber,
  customerName,
  appointmentTime,
  useWhatsApp = false
) => {
  const normalizedAppointmentTime = normalizeDateValue(appointmentTime);
  const appointmentTimeString = normalizedAppointmentTime.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const message = `Hi ${customerName},\n\nYour appointment has been rescheduled to ${appointmentTimeString}.\n\nWe look forward to seeing you then.`;

  if (useWhatsApp) {
    return sendWhatsApp(phoneNumber, message);
  }
  return sendSMS(phoneNumber, message);
};

export default {
  sendSMS,
  sendWhatsApp,
  sendConfirmationMessage,
  sendReminderMessage,
  sendCancellationMessage,
  sendRescheduleMessage,
};
