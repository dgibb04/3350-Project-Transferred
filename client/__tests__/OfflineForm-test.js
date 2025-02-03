import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import OfflineForm from '../components/OfflineForm';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

describe('OfflineForm', () => {
  beforeAll(() => {
    Platform.OS = 'android';
  });
  afterEach(() => {
    jest.clearAllMocks(); // Clear mocks after each test
  });

  it('should render the form correctly', () => {
    render(<OfflineForm switchPage={jest.fn()} />);

    expect(screen.getByText('Offline Data Entry Form')).toBeTruthy();
    expect(screen.getByText('Patient Health Card No:')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter Health Card Number')).toBeTruthy();
    expect(screen.getByText('Date of Appointment: not set')).toBeTruthy();
  });

  it('should update health card number when typed', () => {
    render(<OfflineForm switchPage={jest.fn()} />);

    const healthCardInput = screen.getByPlaceholderText('Enter Health Card Number');
    fireEvent.changeText(healthCardInput, '12345');

    expect(healthCardInput.props.value).toBe('12345');
  });

  it('should show date picker when clicking on "Select Date" button', () => {
    render(<OfflineForm switchPage={jest.fn()} />);

    const selectDateButton = screen.getByText('SELECT DATE');
    fireEvent.press(selectDateButton);

    expect(screen.getByTestId('datetimepicker')).toBeTruthy(); // Check if DateTimePicker is rendered
  });

  it('should show the correct date when a date is selected', async () => {
    render(<OfflineForm switchPage={jest.fn()} />);

    const selectDateButton = screen.getByText('SELECT DATE');
    fireEvent.press(selectDateButton);

    const date = new Date(2025, 1, 3); // Example date
    fireEvent(screen.getByTestId('datetimepicker'), 'onChange', {
      nativeEvent: { timestamp: date.getTime() },
    });

    expect(screen.getByText(`Date of Appointment: ${date.toISOString().split('T')[0]}`)).toBeTruthy();
  });

  it('should save form data when the form is submitted', async () => {
    render(<OfflineForm switchPage={jest.fn()} />);
    global.alert = jest.fn();

    const healthCardInput = screen.getByPlaceholderText('Enter Health Card Number');
    fireEvent.changeText(healthCardInput, '12345');

    const selectDateButton = screen.getByText('SELECT DATE');
    fireEvent.press(selectDateButton);

    const date = new Date(2025, 1, 3);
    fireEvent(screen.getByTestId('datetimepicker'), 'onChange', {
      nativeEvent: { timestamp: date.getTime() },
    });

    const submitButton = screen.getByText('Submit');
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '12345_2025-02-03.json',
        JSON.stringify({
          healthCardNumber: '12345',
          selectedDate: date,
        })
      );
      expect(global.alert).toHaveBeenCalledWith('Form saved locally.');
    });
  });

  it('should show alert if form is submitted without health card number or date', async () => {
    render(<OfflineForm switchPage={jest.fn()} />);

    const submitButton = screen.getByText('Submit');
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith('Please enter both health card number and appointment date.');
    });
  });
});
