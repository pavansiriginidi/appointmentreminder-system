import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import AppointmentForm from '../components/AppointmentForm';
import { vi } from 'vitest';

vi.mock('axios');

describe('AppointmentForm', () => {
  it('renders the appointment form and shows validation errors', async () => {
    render(<AppointmentForm />);

    expect(screen.getByRole('heading', { name: /book your appointment/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book appointment/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /book appointment/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/phone number is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/appointment time is required/i)).toBeInTheDocument();
  });

  it('submits the form successfully with valid input', async () => {
    axios.post.mockResolvedValue({ data: { id: 'abc123' } });

    render(<AppointmentForm />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Anjali Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: '9515942071' },
    });
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    futureDate.setHours(futureDate.getHours() + 1, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    const futureDateString = `${futureDate.getFullYear()}-${pad(futureDate.getMonth() + 1)}-${pad(futureDate.getDate())}T${pad(futureDate.getHours())}:00`;
    fireEvent.change(screen.getByLabelText(/appointment date & time/i), {
      target: { value: futureDateString },
    });
    fireEvent.change(screen.getByLabelText(/notes/i), {
      target: { value: 'Test appointment reminder' },
    });

    fireEvent.click(screen.getByRole('button', { name: /book appointment/i }));

    await waitFor(() => {
      expect(screen.getByText(/appointment confirmed for anjali sharma/i)).toBeInTheDocument();
    });

    expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/appointments'), expect.objectContaining({
      name: 'Anjali Sharma',
      phone: '+919515942071',
    }));
  });
});
