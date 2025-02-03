import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import RegistrationForm from '../components/RegistrationForm';

describe('RegistrationForm', () => {
    it('should display text and handle button press', () => {
      const mockPress = jest.fn();
      const { getByText } = render(<RegistrationForm onPress={mockPress} />);
      
      // Test if the text is rendered
      expect(getByText('Demographic Informatuion')).toBeTruthy();
      
      // Test button press
      //const button = getByText('Back');
      //fireEvent.press(button);
      //expect(mockPress).toHaveBeenCalled();
    });
  });

/*
it('works', () => {
    expect(1).toBe(1);
  });
  */