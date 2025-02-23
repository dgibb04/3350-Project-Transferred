import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Login from '../components/Login';
import { useAuth } from '../contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';


jest.mock('@react-native-async-storage/async-storage');
jest.mock('../contexts/AuthContext');


// Create a dummy jwt token
const base64urlEncode = (str) => {
    return Buffer.from(str)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
};

const header = { alg: 'HS256', typ: 'JWT' };
const payload = { role: 'HealthcareWorker', exp: Math.floor(Date.now() / 1000) + 3600 };

const encodedHeader = base64urlEncode(JSON.stringify(header));
const encodedPayload = base64urlEncode(JSON.stringify(payload));
const signature = 'dummySignature';

const mockToken = `${encodedHeader}.${encodedPayload}.${signature}`;


describe('Login Component', () => {
    let mockSwitchPage;
    let mockHandleLogin;
    let mockHandleLogout;

    beforeEach(() => {
        jest.clearAllMocks();
        global.fetch = jest.fn();
        global.alert = jest.fn();

        mockSwitchPage = jest.fn();
        mockHandleLogin = jest.fn();
        mockHandleLogout = jest.fn();

        useAuth.mockReturnValue({
            handleLogin: mockHandleLogin,
            handleLogout: mockHandleLogout,
        });

        AsyncStorage.getAllKeys = jest.fn().mockResolvedValue([]);
        AsyncStorage.getItem = jest.fn().mockResolvedValue('{}');
        AsyncStorage.removeItem = jest.fn().mockResolvedValue();
    });

    it('should successfully log in and navigate based on role', async () => {
        const formData = { healthcamp: '123', height: '170', weight: '70' };
        const key = '1234_2025-02-23_registration.json';
        AsyncStorage.getAllKeys.mockResolvedValue([key]);
        AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(formData));

        const mockResponse = { token: mockToken };
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
        });

        const { getByText, getByPlaceholderText } = render(
            <Login switchPage={mockSwitchPage} />
        );

        fireEvent.changeText(getByPlaceholderText('Enter Username'), 'testUser');
        fireEvent.changeText(getByPlaceholderText('Enter Password'), 'testPassword');
        fireEvent.press(getByText('Login'));

        await waitFor(() => expect(mockSwitchPage).toHaveBeenCalledWith('healthprodash'));

        expect(global.fetch).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    username: 'testUser',
                    password: 'testPassword',
                }),
            })
        );
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith(key);
    });

    it('should handle failed login and show an error message', async () => {
        const mockResponse = { message: 'Login failed. Please try again.' };
        global.fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => mockResponse,
        });

        const { getByText, getByPlaceholderText } = render(
            <Login switchPage={mockSwitchPage} />
        );

        fireEvent.changeText(getByPlaceholderText('Enter Username'), 'testUser');
        fireEvent.changeText(getByPlaceholderText('Enter Password'), 'testPassword');
        fireEvent.press(getByText('Login'));

        await waitFor(() => expect(getByText('Login failed. Please try again.')).toBeTruthy());

        expect(global.fetch).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({
                    username: 'testUser',
                    password: 'testPassword',
                }),
            })
        );

        expect(mockSwitchPage).not.toHaveBeenCalled();
        expect(AsyncStorage.getAllKeys).not.toHaveBeenCalled();
    });

    it('should handle errors during offline form upload and not remove the form', async () => {
        const formData = { healthcamp: '123', height: '170', weight: '70' };
        const key = '1234_2025-02-23_registration.json';
        AsyncStorage.getAllKeys.mockResolvedValue([key]);
        AsyncStorage.getItem.mockResolvedValue(JSON.stringify(formData));

        const mockResponse = { token: mockToken };
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        global.fetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({ error: 'Upload failed' }),
        });

        const { getByText, getByPlaceholderText } = render(
            <Login switchPage={mockSwitchPage} />
        );

        fireEvent.changeText(getByPlaceholderText('Enter Username'), 'testUser');
        fireEvent.changeText(getByPlaceholderText('Enter Password'), 'testPassword');
        fireEvent.press(getByText('Login'));

        await waitFor(() => expect(mockSwitchPage).toHaveBeenCalledWith('healthprodash'));

        expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
        expect(global.alert).toHaveBeenCalledWith('Error uploading 1 form(s). Please check fields for invalid data.');
    });
});
