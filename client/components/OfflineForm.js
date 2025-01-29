import React, { useState } from 'react';
import { Platform, Text, View, Button, TouchableOpacity, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
const s = require('../style');

let DatePickerComponent;

if (Platform.OS === 'web') {
  DatePickerComponent = require('react-datepicker').default;
} else {
  DatePickerComponent = require('@react-native-community/datetimepicker').default;
}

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

                <TouchableOpacity style={s.backButton} onPress={() => {/* handle form submission */}}>
                    <Button title="Submit"></Button>
                </TouchableOpacity>            
            </View>
        </View>
        
    );
}