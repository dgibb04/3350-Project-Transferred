import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import RegistrationForm from '../components/RegistrationForm';

describe('RegistrationForm', () => {
    it('should display all registration fields', () => {
        const mockPress = jest.fn();
        const { getByText } = render(<RegistrationForm onPress={mockPress} />);

        // Test if each heading is rendered
        expect(getByText('Demographic Information')).toBeTruthy();

        expect(getByText('Emergency Contact')).toBeTruthy();

        expect(getByText('Insurance')).toBeTruthy();

        expect(getByText('Eye Health')).toBeTruthy();

        expect(getByText('General Health')).toBeTruthy();

        // Test button press
        //const button = getByText('Back');
        //fireEvent.press(button);
        //expect(mockPress).toHaveBeenCalled();
    });
    
    it('should default commonly false fields to false', () => {
        const { getByTestId } = render(<RegistrationForm />);
        
        const glassesInput = getByTestId('glasses-input');
        expect(glassesInput.props.value).toBe('false'); // Ensure the default value is 'false'
    });
});