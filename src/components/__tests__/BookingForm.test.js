import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import BookingForm from '../BookingForm';

describe('BookingForm', () => {
  beforeEach(() => {
    render(<BookingForm />);
  });

  test('renders booking form with all fields', () => {
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/time/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/guests/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
  });

  test('shows validation errors when form is submitted empty', async () => {
    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/date is required/i)).toBeInTheDocument();
      expect(screen.getByText(/time is required/i)).toBeInTheDocument();
      expect(screen.getByText(/guests is required/i)).toBeInTheDocument();
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/last name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/phone is required/i)).toBeInTheDocument();
    });
  });

  test('validates email format', async () => {
    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.blur(emailInput);

    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });
  });

  test('validates number of guests', async () => {
    const guestsInput = screen.getByLabelText(/guests/i);
    fireEvent.change(guestsInput, { target: { value: '0' } });
    
    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/must have at least 1 guest/i)).toBeInTheDocument();
    });
  });

  test('validates maximum number of guests', async () => {
    const guestsInput = screen.getByLabelText(/guests/i);
    fireEvent.change(guestsInput, { target: { value: '11' } });
    
    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/maximum 10 guests per booking/i)).toBeInTheDocument();
    });
  });

  test('allows valid form submission', async () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: dateString } });
    fireEvent.change(screen.getByLabelText(/time/i), { target: { value: '19:00' } });
    fireEvent.change(screen.getByLabelText(/guests/i), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'john.doe@example.com' } });
    fireEvent.change(screen.getByLabelText(/phone/i), { target: { value: '1234567890' } });

    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/thank you! your reservation has been submitted successfully/i)).toBeInTheDocument();
    });
  });

  test('clears error when user starts typing', async () => {
    const firstNameInput = screen.getByLabelText(/first name/i);
    const submitButton = screen.getByRole('button', { name: /reserve table/i });
    
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
    });

    fireEvent.change(firstNameInput, { target: { value: 'John' } });

    await waitFor(() => {
      expect(screen.queryByText(/first name is required/i)).not.toBeInTheDocument();
    });
  });
});

