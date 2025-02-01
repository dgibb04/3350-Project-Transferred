import React, { useState } from 'react';
import { Platform, Text, View, Button, TouchableOpacity, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReactDatePicker from 'react-datepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-datepicker/dist/react-datepicker.css';
const s = require('../style');

import ODash from './ODash';

export default function OfflineForm({ switchPage }) {
    const [healthCardNumber, setHealthCardNumber] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);

    const handleDateChange = (event, newDate) => {
        if (newDate) {
            setSelectedDate(newDate);
        }
    };

    const renderNativeDatePicker = () => (
        <DateTimePicker
            value={selectedDate || new Date()}
            mode="date"
            display="default"
            onChange={handleDateChange}
        />
    );

    const renderWebDatePicker = () => (
        <ReactDatePicker
            selected={selectedDate}
            onChange={setSelectedDate}
            dateFormat="MM/dd/yyyy"
            popperPlacement="bottom"
            popperModifiers={{
                offset: {
                    enabled: true,
                    offset: '0, 10px'
                },
            }}
        />
    );

    const saveFormData = async (formData) => {
        try {
            const formattedDate = selectedDate.toISOString().split('T')[0];
            const fileName = `${healthCardNumber}_${formattedDate}.json`;

            await AsyncStorage.setItem(fileName, JSON.stringify(formData));
            console.log(`Form data saved as ${fileName}`);
        } catch (error) {
            console.error("Error saving form data:", error);
        }
      };

      const handleFormSubmission = async () => {
        if (!healthCardNumber || !selectedDate) {
            alert("Please enter both health card number and appointment date.");
            return;
        }

        const formData = {
            healthCardNumber,
            selectedDate,
            // Add other form fields here when added
        };

        await saveFormData(formData);

        alert("Form saved locally.");
        setHealthCardNumber('');  // Reset health card input
        setSelectedDate(null); // Reset date picker
    };

    return (
        <View style={s.container}>

            <Text style={s.title}>Offline Data Entry Form</Text>

            <View style={s.horizontalMenu}>
                <TouchableOpacity onPress={() => switchPage('Login')}>
                    <Text style={s.normalButton}>Back to Login</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => switchPage('ManageForms')}> 
                    <Text style={s.normalButton}>Delete Local Forms</Text>
                </TouchableOpacity>
            </View>


            <View style={{ padding: 20 }}>
            
                <Text>Patient Health Card No:</Text>
                <TextInput
                    style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
                    placeholder="Enter Health Card Number"
                    value={healthCardNumber}
                    onChangeText={setHealthCardNumber}
                />

                <Text>Date of Appointment:</Text>

                {Platform.OS === 'web' && renderWebDatePicker()}
                {Platform.OS !== 'web' && renderNativeDatePicker()}

                <TouchableOpacity onPress={() => setSelectedDate(new Date())}>
                    <Text style={s.backButtonText}>Set Current Date</Text>
                </TouchableOpacity>

                
                <TouchableOpacity onPress={handleFormSubmission}>
                    <Text style={s.normalButton}>Submit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={() => switchPage('odash')}>
                    <Text style={s.normalButton}>Log Patient Data (Offline)</Text>
                </TouchableOpacity>
                
            </View>
        </View>
        
    );
}