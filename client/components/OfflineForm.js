import React, { useState } from 'react';
import { Platform, Text, View, Button, TouchableOpacity, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReactDatePicker from 'react-datepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-datepicker/dist/react-datepicker.css';
const s = require('../style');

export default function OfflineForm({ switchPage }) {
    const [patientID, setPatientID] = useState('');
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

    const saveFormData = async (healthCardNum, appointmentDate, formData) => {
        try {
            const formattedDate = appointmentDate.toISOString().split('T')[0];
            const fileName = `${healthCardNum}_${formattedDate}.json`;

            await AsyncStorage.setItem(fileName, JSON.stringify(formData));
            console.log(`Form data saved as ${fileName}`);
        } catch (error) {
            console.error("Error saving form data:", error);
        }
      };

      const handleFormSubmission = async () => {
        if (!patientID || !selectedDate) {
            alert("Please enter both health card number and appointment date.");
            return;
        }

        const formData = {
            patientID,
            selectedDate,
            // Add other form fields here when added
        };

        await saveFormData(patientID, selectedDate, formData);

        alert("Form saved locally.");
        setPatientID('');  // Reset patient ID input
        setSelectedDate(null); // Reset date picker
    };

    return (
        <View style={s.container}>
            <Text style={s.title}>Offline Data Entry Form</Text>
            <TouchableOpacity onPress={() => switchPage('Login')}>
                <Text style={s.backButtonText}>Back to Login</Text>
            </TouchableOpacity>


            <View style={{ padding: 20 }}>
            
                <Text>Patient Health Card No:</Text>
                <TextInput
                    style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
                    placeholder="Enter Health Card Number"
                    value={patientID}
                    onChangeText={setPatientID}
                />

                <Text>Date of Appointment:</Text>

                {Platform.OS === 'web' && renderWebDatePicker()}
                {Platform.OS !== 'web' && renderNativeDatePicker()}

                <TouchableOpacity onPress={() => setSelectedDate(new Date())}>
                    <Text style={s.backButtonText}>Set Current Date</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 20 }}>
                <Button title="Submit" onPress={handleFormSubmission} />
                </View>
          
            </View>
        </View>
        
    );
}