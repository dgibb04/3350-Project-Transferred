import React from 'react';
import { render } from '@testing-library/react-native';
import PatientRegistration from '../components/PatientRegistration';

describe('RegistrationForm', () => {
    it('should display all registration fields', () => {
        const mockPress = jest.fn();
        const { getByText } = render(<PatientRegistration onPress={mockPress} />);

        // Test if each mandatory field is present
        expect(getByText('Health Card No / Government ID')).toBeTruthy();

        expect(getByText('Health Camp Number')).toBeTruthy();

        expect(getByText('Date of Birth')).toBeTruthy();

        expect(getByText('Full Name')).toBeTruthy();
    });
    
    it('shouldn’t allow the user to submit patient data with errors, and should alert them to fix them', () => {
        const { getByText } = render(<PatientRegistration />);
        
        const submitButton = getByText('Submit');
        fireEvent.press(submitButton);
        
        expect(getByText('Please fix the errors in the form before submitting.')).toBeTruthy();
    });
    
});