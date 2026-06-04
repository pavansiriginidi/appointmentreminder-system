import { useState } from 'react';
import axios from 'axios';
import './AppointmentForm.css';

/**
 * Appointment Form Component
 */
function AppointmentForm() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    appointmentTime: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [slotSuggestions, setSlotSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  const sanitizePhone = (value) => value.replace(/[^\d+]/g, '');

  const normalizeIndianPhone = (value) => {
    const cleaned = sanitizePhone(value);
    if (/^[6-9]\d{9}$/.test(cleaned)) {
      return `+91${cleaned}`;
    }
    if (/^91[6-9]\d{9}$/.test(cleaned)) {
      return `+${cleaned}`;
    }
    return cleaned;
  };

  /**
   * Handle input change
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'phone' ? sanitizePhone(value) : value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    if (slotSuggestions.length) {
      setSlotSuggestions([]);
    }
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    const cleanedPhone = sanitizePhone(formData.phone);
    if (!cleanedPhone) {
      newErrors.phone = 'Phone number is required';
    } else if (
      !/^[6-9]\d{9}$/.test(cleanedPhone) &&
      !/^\+91[6-9]\d{9}$/.test(cleanedPhone) &&
      !/^91[6-9]\d{9}$/.test(cleanedPhone)
    ) {
      newErrors.phone = 'Invalid Indian mobile number. Use 10 digits or +91XXXXXXXXXX.';
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = 'Appointment time is required';
    } else {
      const appointmentDate = new Date(formData.appointmentTime);
      const now = new Date();
      if (appointmentDate <= now) {
        newErrors.appointmentTime = 'Appointment time must be in the future';
      } else if (appointmentDate.getMinutes() !== 0 || appointmentDate.getSeconds() !== 0) {
        newErrors.appointmentTime = 'Appointment slot must begin on the hour, e.g. 09:00 or 10:00.';
      }
    }

    return newErrors;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const normalizedPhone = normalizeIndianPhone(formData.phone);
      const payload = {
        name: formData.name,
        phone: normalizedPhone,
        appointmentTime: new Date(formData.appointmentTime).toISOString(),
        notes: formData.notes,
      };
      const response = await axios.post(`${API_URL}/appointments`, payload);

      setMessage({
        type: 'success',
        text: `✓ Appointment confirmed for ${formData.name}! Confirmation will be sent shortly.`,
      });
      setSlotSuggestions([]);

      setFormData({
        name: '',
        phone: '',
        appointmentTime: '',
        notes: '',
      });
      setErrors({});

      setTimeout(() => setMessage(null), 5000);
    } catch (error) {
      const response = error.response?.data;
      const errorMessage = response?.message || 'Failed to create appointment';
      setMessage({
        type: 'error',
        text: `✗ ${errorMessage}`,
      });
      setSlotSuggestions(response?.suggestions || []);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum datetime (current time + 1 hour)
  const now = new Date();
  now.setHours(now.getHours() + 1);
  const minDateTime = now.toISOString().slice(0, 16);

  return (
    <div className="form-container">
      <div className="form-card card">
        <h2 className="form-title">📅 Book Your Appointment</h2>
        <p className="form-subtitle">Fill in your details to schedule an appointment. You'll receive a confirmation message.</p>

        {message && (
          <div className={`alert alert-${message.type}`}>
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              disabled={loading}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              id="phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9515942071 or +919515942071"
              disabled={loading}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="appointmentTime">Appointment Date & Time *</label>
            <input
              id="appointmentTime"
              type="datetime-local"
              name="appointmentTime"
              value={formData.appointmentTime}
              onChange={handleChange}
              min={minDateTime}
              disabled={loading}
            />
            {errors.appointmentTime && <span className="form-error">{errors.appointmentTime}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes (Optional)</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any additional notes or special requests..."
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary form-submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Booking...
              </>
            ) : (
              <>
                <span>✓</span>
                Book Appointment
              </>
            )}
          </button>
        </form>

        {slotSuggestions.length > 0 && (
          <div className="suggestions-box">
            <h4>Suggested Available Slots</h4>
            <p>The slot you picked is unavailable. Please try one of these:</p>
            <ul>
              {slotSuggestions.map((slot) => (
                <li key={slot}>{slot}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="form-info">
          <p>💬 <strong>WhatsApp Integration:</strong> Confirmation and reminder messages will be sent to your phone via WhatsApp.</p>
          <p>⏰ <strong>Reminders:</strong> You'll receive a reminder 1 hour before your appointment.</p>
        </div>
      </div>
    </div>
  );
}

export default AppointmentForm;
