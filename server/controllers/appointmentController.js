import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/firebase.js';
import {
  sendCancellationMessage,
  sendRescheduleMessage,
} from '../services/smsService.js';
import { scheduleConfirmation } from '../services/confirmationScheduler.js';
import { AppError } from '../middleware/errorHandler.js';

const HOURS_IN_MS = 60 * 60 * 1000;
const WORKDAY_START = 9;
const WORKDAY_END = 18; // Last slot starts at 6:00 PM

const parseDate = (value) => {
  if (value instanceof Date) {
    return value;
  }

  if (value && typeof value.toDate === 'function') {
    return value.toDate();
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError('Invalid appointment time format', 400);
  }
  return date;
};

const isTopOfHourSlot = (date) => {
  return date.getMinutes() === 0 && date.getSeconds() === 0 && date.getMilliseconds() === 0;
};

const getAppointmentEndTime = (start) => new Date(start.getTime() + HOURS_IN_MS);

const hasConflict = (requestedStart, requestedEnd, existingStart, existingEnd) => {
  return requestedStart < existingEnd && requestedEnd > existingStart;
};

const getSameDayWindow = (date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  return { startOfDay, endOfDay };
};

const formatSlotLabel = (date) => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const formatSlotValue = (date) => date.toTimeString().slice(0, 5);

const getAvailableSlotSuggestions = (existingAppointments, requestedStart, count = 3) => {
  const suggestions = [];
  const occupiedRanges = existingAppointments.map((appt) => {
    const start = parseDate(appt.appointmentTime);
    const end = appt.appointmentEndTime ? parseDate(appt.appointmentEndTime) : getAppointmentEndTime(start);
    return { start, end };
  });

  let nextSlot = getAppointmentEndTime(requestedStart);
  const { endOfDay } = getSameDayWindow(requestedStart);

  while (suggestions.length < count && nextSlot <= endOfDay && nextSlot.getHours() <= WORKDAY_END) {
    const nextEnd = getAppointmentEndTime(nextSlot);
    const conflict = occupiedRanges.some((range) => hasConflict(nextSlot, nextEnd, range.start, range.end));
    if (!conflict) {
      suggestions.push(formatSlotLabel(nextSlot));
    }
    nextSlot = getAppointmentEndTime(nextSlot);
  }

  return suggestions;
};

const normalizeIndianPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') {
    throw new AppError('Phone number is required', 400);
  }

  const cleaned = phone.replace(/[^\d+]/g, '');
  let digits = cleaned;
  if (digits.startsWith('+')) {
    if (!digits.startsWith('+91')) {
      throw new AppError('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.', 400);
    }
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new AppError('Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.', 400);
  }

  return `+91${digits}`;
};

const getWorkingSlotValues = () => {
  const slots = [];
  for (let hour = WORKDAY_START; hour <= WORKDAY_END; hour += 1) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return slots;
};

export const createAppointment = async (req, res, next) => {
  try {
    const { name, phone, appointmentTime, notes } = req.body;

    if (!name || !phone || !appointmentTime) {
      throw new AppError('Missing required fields: name, phone, appointmentTime', 400);
    }

    const requestedStart = parseDate(appointmentTime);
    const now = new Date();

    if (requestedStart <= now) {
      throw new AppError('Appointment time must be in the future', 400);
    }

    if (!isTopOfHourSlot(requestedStart)) {
      throw new AppError('Appointment slot must start on the hour, e.g. 09:00 AM or 10:00 AM.', 400);
    }

    const requestedHour = requestedStart.getHours();
    if (requestedHour < WORKDAY_START || requestedHour > WORKDAY_END) {
      throw new AppError('Appointments can only be booked between 09:00 AM and 06:00 PM.', 400);
    }

    const requestedEnd = getAppointmentEndTime(requestedStart);
    const { startOfDay, endOfDay } = getSameDayWindow(requestedStart);

    const snapshot = await db
      .collection('appointments')
      .where('appointmentTime', '>=', startOfDay)
      .where('appointmentTime', '<=', endOfDay)
      .get();

    const existingAppointments = [];
    const conflictingAppointments = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.status === 'cancelled') return;
      try {
        const existingStart = parseDate(data.appointmentTime);
        const existingEnd = data.appointmentEndTime ? parseDate(data.appointmentEndTime) : getAppointmentEndTime(existingStart);
        existingAppointments.push({ appointmentTime: existingStart, appointmentEndTime: existingEnd });
        if (hasConflict(requestedStart, requestedEnd, existingStart, existingEnd)) {
          conflictingAppointments.push({ existingStart, existingEnd });
        }
      } catch (error) {
        console.warn(`⚠ Skipping invalid appointment ${doc.id}: ${error.message}`);
      }
    });

    if (conflictingAppointments.length > 0) {
      const suggestions = getAvailableSlotSuggestions(existingAppointments, requestedStart);
      return res.status(409).json({ success: false, message: 'This appointment slot is already booked.', suggestions });
    }

    const normalizedPhone = normalizeIndianPhoneNumber(phone);
    const appointmentId = uuidv4();
    const appointment = {
      id: appointmentId,
      customerName: name.trim(),
      phoneNumber: normalizedPhone,
      appointmentDate: requestedStart.toISOString().split('T')[0],
      appointmentTime: requestedStart,
      appointmentStartTime: requestedStart,
      appointmentEndTime: requestedEnd,
      createdAt: now,
      updatedAt: now,
      status: 'confirmed',
      confirmationSent: false,
      confirmationSentAt: null,
      reminderSent: false,
      reminderSentAt: null,
      messageStatus: 'pending',
      notes: notes || '',
    };

    await db.collection('appointments').doc(appointmentId).set(appointment);
    scheduleConfirmation(appointmentId, appointment, 0);

    res.status(201).json({ success: true, message: 'Appointment created successfully! Confirmation will be sent shortly.', data: appointment });
  } catch (error) {
    next(error);
  }
};

export const getAvailability = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      throw new AppError('Date is required for availability lookup', 400);
    }

    const [year, month, day] = date.split('-').map((value) => parseInt(value, 10));
    if (!year || !month || !day) {
      throw new AppError('Invalid date format. Use YYYY-MM-DD.', 400);
    }

    const requestedDate = new Date(year, month - 1, day);
    if (Number.isNaN(requestedDate.getTime())) {
      throw new AppError('Invalid date format. Use YYYY-MM-DD.', 400);
    }

    const now = new Date();
    const isToday = requestedDate.toDateString() === now.toDateString();
    const { startOfDay, endOfDay } = getSameDayWindow(requestedDate);

    const snapshot = await db
      .collection('appointments')
      .where('appointmentTime', '>=', startOfDay)
      .where('appointmentTime', '<=', endOfDay)
      .get();

    const bookedSlots = [];
    const existingAppointments = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.status === 'cancelled') return;
      try {
        const existingStart = parseDate(data.appointmentTime);
        const existingEnd = data.appointmentEndTime ? parseDate(data.appointmentEndTime) : getAppointmentEndTime(existingStart);
        existingAppointments.push({ start: existingStart, end: existingEnd });
        bookedSlots.push(formatSlotValue(existingStart));
      } catch (error) {
        console.warn(`⚠ Skipping invalid appointment ${doc.id}: ${error.message}`);
      }
    });

    const availableSlots = [];
    for (let hour = WORKDAY_START; hour <= WORKDAY_END; hour += 1) {
      const slot = new Date(requestedDate);
      slot.setHours(hour, 0, 0, 0);
      const slotEnd = getAppointmentEndTime(slot);
      if (isToday && slot <= now) continue;
      const conflict = existingAppointments.some((range) => hasConflict(slot, slotEnd, range.start, range.end));
      if (!conflict) {
        availableSlots.push({ value: formatSlotValue(slot), label: formatSlotLabel(slot) });
      }
    }

    res.status(200).json({ success: true, date, availableSlots, bookedSlots, workingHours: { start: '09:00', end: '18:00' } });
  } catch (error) {
    next(error);
  }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const { status, sortBy = 'appointmentTime', order = 'asc' } = req.query;
    const allowedSortFields = ['appointmentTime', 'customerName', 'status', 'appointmentDate'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'appointmentTime';
    const orderDirection = order.toLowerCase() === 'desc' ? 'desc' : 'asc';

    let query = db.collection('appointments');
    if (status) {
      query = query.where('status', '==', status);
    }
    query = query.orderBy(sortField, orderDirection);

    const snapshot = await query.get();
    const appointments = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.appointmentTime && typeof data.appointmentTime.toDate === 'function') {
        data.appointmentTime = data.appointmentTime.toDate().toISOString();
      }
      if (data.appointmentStartTime && typeof data.appointmentStartTime.toDate === 'function') {
        data.appointmentStartTime = data.appointmentStartTime.toDate().toISOString();
      }
      if (data.appointmentEndTime && typeof data.appointmentEndTime.toDate === 'function') {
        data.appointmentEndTime = data.appointmentEndTime.toDate().toISOString();
      }
      if (data.createdAt && typeof data.createdAt.toDate === 'function') {
        data.createdAt = data.createdAt.toDate().toISOString();
      }
      if (data.updatedAt && typeof data.updatedAt.toDate === 'function') {
        data.updatedAt = data.updatedAt.toDate().toISOString();
      }
      if (data.confirmationSentAt && typeof data.confirmationSentAt.toDate === 'function') {
        data.confirmationSentAt = data.confirmationSentAt.toDate().toISOString();
      }
      if (data.reminderSentAt && typeof data.reminderSentAt.toDate === 'function') {
        data.reminderSentAt = data.reminderSentAt.toDate().toISOString();
      }
      appointments.push({ id: doc.id, ...data });
    });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    next(error);
  }
};

export const getUserAppointments = async (req, res, next) => {
  try {
    // Public-facing endpoint: return a view-only list for users (no phone, no management fields)
    const { status, sortBy = 'appointmentTime', order = 'asc' } = req.query;
    const allowedSortFields = ['appointmentTime', 'customerName', 'status', 'appointmentDate'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'appointmentTime';
    const orderDirection = order.toLowerCase() === 'desc' ? 'desc' : 'asc';

    // Fetch appointments (admins use /appointments which remains protected)
    let query = db.collection('appointments').orderBy(sortField, orderDirection);
    const snapshot = await query.get();

    const appointments = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      // Skip cancelled appointments from public view
      if (data.status === 'cancelled') return;

      try {
        const appt = {};
        appt.id = doc.id;
        appt.customerName = data.customerName || data.name || '';
        appt.status = data.status || 'confirmed';

        // Normalize appointment time to ISO and appointmentDate string
        if (data.appointmentTime && typeof data.appointmentTime.toDate === 'function') {
          const iso = data.appointmentTime.toDate().toISOString();
          appt.appointmentTime = iso;
          appt.appointmentDate = iso.slice(0, 10);
        } else if (data.appointmentTime) {
          appt.appointmentTime = (new Date(data.appointmentTime)).toISOString();
          appt.appointmentDate = appt.appointmentTime.slice(0, 10);
        } else if (data.appointmentDate) {
          appt.appointmentDate = data.appointmentDate;
          appt.appointmentTime = data.appointmentStartTime ? (new Date(data.appointmentStartTime)).toISOString() : null;
        }

        // Allow optional filtering by status
        if (status && appt.status !== status) return;

        appointments.push(appt);
      } catch (err) {
        console.warn(`Skipping invalid appointment ${doc.id}: ${err.message}`);
      }
    });

    res.status(200).json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await db.collection('appointments').doc(id).get();
    if (!doc.exists) {
      throw new AppError('Appointment not found', 404);
    }

    const appointment = doc.data();
    if (appointment.appointmentTime && typeof appointment.appointmentTime.toDate === 'function') {
      appointment.appointmentTime = appointment.appointmentTime.toDate().toISOString();
    }
    if (appointment.appointmentStartTime && typeof appointment.appointmentStartTime.toDate === 'function') {
      appointment.appointmentStartTime = appointment.appointmentStartTime.toDate().toISOString();
    }
    if (appointment.appointmentEndTime && typeof appointment.appointmentEndTime.toDate === 'function') {
      appointment.appointmentEndTime = appointment.appointmentEndTime.toDate().toISOString();
    }
    if (appointment.createdAt && typeof appointment.createdAt.toDate === 'function') {
      appointment.createdAt = appointment.createdAt.toDate().toISOString();
    }
    if (appointment.updatedAt && typeof appointment.updatedAt.toDate === 'function') {
      appointment.updatedAt = appointment.updatedAt.toDate().toISOString();
    }
    if (appointment.confirmationSentAt && typeof appointment.confirmationSentAt.toDate === 'function') {
      appointment.confirmationSentAt = appointment.confirmationSentAt.toDate().toISOString();
    }
    if (appointment.reminderSentAt && typeof appointment.reminderSentAt.toDate === 'function') {
      appointment.reminderSentAt = appointment.reminderSentAt.toDate().toISOString();
    }

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    const doc = await db.collection('appointments').doc(id).get();
    if (!doc.exists) {
      throw new AppError('Appointment not found', 404);
    }

    const now = new Date();
    let rescheduleStart = null;

    if (updates.phone) {
      updates.phoneNumber = normalizeIndianPhoneNumber(updates.phone);
      delete updates.phone;
    } else if (updates.phoneNumber) {
      updates.phoneNumber = normalizeIndianPhoneNumber(updates.phoneNumber);
    }

    if (updates.appointmentTime) {
      const requestedStart = parseDate(updates.appointmentTime);
      if (requestedStart <= now) {
        throw new AppError('Appointment time must be in the future', 400);
      }
      if (!isTopOfHourSlot(requestedStart)) {
        throw new AppError('Appointment slot must start on the hour, e.g. 09:00 AM or 10:00 AM.', 400);
      }
      const requestedHour = requestedStart.getHours();
      if (requestedHour < WORKDAY_START || requestedHour > WORKDAY_END) {
        throw new AppError('Appointments can only be booked between 09:00 AM and 06:00 PM.', 400);
      }

      const requestedEnd = getAppointmentEndTime(requestedStart);
      const { startOfDay, endOfDay } = getSameDayWindow(requestedStart);
      const snapshot = await db
        .collection('appointments')
        .where('appointmentTime', '>=', startOfDay)
        .where('appointmentTime', '<=', endOfDay)
        .get();

      const conflictingAppointments = [];
      snapshot.forEach((otherDoc) => {
        if (otherDoc.id === id) return;
        const data = otherDoc.data();
        if (data.status === 'cancelled') return;
        try {
          const existingStart = parseDate(data.appointmentTime);
          const existingEnd = data.appointmentEndTime ? parseDate(data.appointmentEndTime) : getAppointmentEndTime(existingStart);
          if (hasConflict(requestedStart, requestedEnd, existingStart, existingEnd)) {
            conflictingAppointments.push({ existingStart, existingEnd });
          }
        } catch (error) {
          console.warn(`⚠ Skipping invalid appointment ${otherDoc.id} during reschedule: ${error.message}`);
        }
      });

      if (conflictingAppointments.length > 0) {
        const suggestions = getAvailableSlotSuggestions(conflictingAppointments, requestedStart);
        return res.status(409).json({ success: false, message: 'Selected slot is unavailable. Please choose another time.', suggestions });
      }

      const requestedEndTime = getAppointmentEndTime(requestedStart);
      updates.appointmentTime = requestedStart;
      updates.appointmentStartTime = requestedStart;
      updates.appointmentEndTime = requestedEndTime;
      updates.appointmentDate = requestedStart.toISOString().split('T')[0];
      updates.status = 'rescheduled';
      rescheduleStart = requestedStart;
    }

    updates.updatedAt = new Date();
    await db.collection('appointments').doc(id).update(updates);

    const updatedDoc = await db.collection('appointments').doc(id).get();
    const updatedAppointment = updatedDoc.data();

    if (rescheduleStart) {
      try {
        const useWhatsApp = process.env.USE_WHATSAPP === 'true';
        await sendRescheduleMessage(updatedAppointment.phoneNumber, updatedAppointment.customerName, rescheduleStart, useWhatsApp);
        await db.collection('appointments').doc(id).update({ messageStatus: 'sent', updatedAt: new Date() });
      } catch (messageError) {
        console.warn('Failed to send reschedule message:', messageError.message);
        await db.collection('appointments').doc(id).update({ messageStatus: 'failed', updatedAt: new Date() });
      }
    }

    if (updatedAppointment.appointmentTime && typeof updatedAppointment.appointmentTime.toDate === 'function') {
      updatedAppointment.appointmentTime = updatedAppointment.appointmentTime.toDate().toISOString();
    }
    if (updatedAppointment.appointmentStartTime && typeof updatedAppointment.appointmentStartTime.toDate === 'function') {
      updatedAppointment.appointmentStartTime = updatedAppointment.appointmentStartTime.toDate().toISOString();
    }
    if (updatedAppointment.appointmentEndTime && typeof updatedAppointment.appointmentEndTime.toDate === 'function') {
      updatedAppointment.appointmentEndTime = updatedAppointment.appointmentEndTime.toDate().toISOString();
    }
    if (updatedAppointment.createdAt && typeof updatedAppointment.createdAt.toDate === 'function') {
      updatedAppointment.createdAt = updatedAppointment.createdAt.toDate().toISOString();
    }
    if (updatedAppointment.updatedAt && typeof updatedAppointment.updatedAt.toDate === 'function') {
      updatedAppointment.updatedAt = updatedAppointment.updatedAt.toDate().toISOString();
    }
    if (updatedAppointment.confirmationSentAt && typeof updatedAppointment.confirmationSentAt.toDate === 'function') {
      updatedAppointment.confirmationSentAt = updatedAppointment.confirmationSentAt.toDate().toISOString();
    }
    if (updatedAppointment.reminderSentAt && typeof updatedAppointment.reminderSentAt.toDate === 'function') {
      updatedAppointment.reminderSentAt = updatedAppointment.reminderSentAt.toDate().toISOString();
    }

    res.status(200).json({ success: true, message: 'Appointment updated successfully', data: updatedAppointment });
  } catch (error) {
    next(error);
  }
};

export const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await db.collection('appointments').doc(id).get();
    if (!doc.exists) {
      throw new AppError('Appointment not found', 404);
    }

    const appointment = doc.data();
    if (appointment.status === 'cancelled') {
      return res.status(200).json({ success: true, message: 'Appointment is already cancelled.' });
    }

    const useWhatsApp = process.env.USE_WHATSAPP === 'true';
    try {
      await sendCancellationMessage(appointment.phoneNumber, appointment.customerName, useWhatsApp, appointment.appointmentTime);
    } catch (messageError) {
      console.warn('Failed to send cancellation message:', messageError.message);
    }

    await db.collection('appointments').doc(id).update({
      status: 'cancelled',
      cancellationReason: req.body.reason || 'Cancelled by user',
      cancellationSent: true,
      cancellationSentAt: new Date(),
      updatedAt: new Date(),
    });

    res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doc = await db.collection('appointments').doc(id).get();
    if (!doc.exists) {
      throw new AppError('Appointment not found', 404);
    }

    const appointment = doc.data();
    if (appointment.status !== 'cancelled') {
      await db.collection('appointments').doc(id).update({ status: 'cancelled', cancellationReason: 'Deleted by admin', updatedAt: new Date() });
    }

    res.status(200).json({ success: true, message: 'Appointment removed successfully' });
  } catch (error) {
    next(error);
  }
};

export const getUpcomingAppointments = async (req, res, next) => {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const snapshot = await db
      .collection('appointments')
      .where('appointmentTime', '>=', now)
      .where('appointmentTime', '<=', tomorrow)
      .orderBy('appointmentTime', 'asc')
      .get();

    const appointments = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (['confirmed', 'upcoming', 'rescheduled'].includes(data.status)) {
        if (data.appointmentTime && typeof data.appointmentTime.toDate === 'function') {
          data.appointmentTime = data.appointmentTime.toDate().toISOString();
        }
        if (data.appointmentEndTime && typeof data.appointmentEndTime.toDate === 'function') {
          data.appointmentEndTime = data.appointmentEndTime.toDate().toISOString();
        }
        appointments.push({ id: doc.id, ...data });
      }
    });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    next(error);
  }
};

export const searchAppointments = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      throw new AppError('Search query is required', 400);
    }

    const snapshot = await db.collection('appointments').get();
    const results = [];
    const queryLower = query.toLowerCase();

    snapshot.forEach((doc) => {
      const data = doc.data();
      const nameField = (data.customerName || data.name || '').toString().toLowerCase();
      const phoneField = (data.phoneNumber || data.phone || '').toString();
      if (nameField.includes(queryLower) || phoneField.includes(query)) {
        if (data.appointmentTime && typeof data.appointmentTime.toDate === 'function') {
          data.appointmentTime = data.appointmentTime.toDate().toISOString();
        }
        if (data.appointmentEndTime && typeof data.appointmentEndTime.toDate === 'function') {
          data.appointmentEndTime = data.appointmentEndTime.toDate().toISOString();
        }
        results.push({ id: doc.id, ...data });
      }
    });

    res.status(200).json({ success: true, count: results.length, data: results });
  } catch (error) {
    next(error);
  }
};

export const getMessageHistory = async (req, res, next) => {
  try {
    const snapshot = await db.collection('messageHistory').orderBy('sentAt', 'desc').get();
    const history = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.sentAt && typeof data.sentAt.toDate === 'function') {
        data.sentAt = data.sentAt.toDate().toISOString();
      }
      history.push({ id: doc.id, ...data });
    });

    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
};

export default {
  createAppointment,
  getAvailability,
  getAllAppointments,
  getUserAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  getUpcomingAppointments,
  searchAppointments,
  getMessageHistory,
};
