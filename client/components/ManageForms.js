import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';

import s from "../style";

export default function ManageForms({ switchPage, lastPage }) {
    const [formList, setFormList] = useState([]);
    const [searchText, setSearchText] = useState('');
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        loadForms();
    }, []);

    // Fetch forms from AsyncStorage
    const loadForms = async () => {
        try {
            let keys = await AsyncStorage.getAllKeys()
            keys = keys.filter(key => key.endsWith('.json'));
            const promises = keys.map(key => AsyncStorage.getItem(key));
            const formData = await Promise.all(promises);

            const forms = formData.map((data, index) => {
                const form = JSON.parse(data);
                const fileName = keys[index];
                const formattedDate = new Date(fileName.match(/(\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})/)[0]);
                return {
                    ...form,
                    fileName,
                    formattedDate,
                    registration: fileName.match(/registration/i) ? 'Registration' : 'Questionnaire'
                };
            });

            // Sort forms by date
            forms.sort((a, b) => b.formattedDate - a.formattedDate);
            setFormList(forms);
        } catch (error) {
            console.error("Error loading forms:", error);
        }
    };

    // Search through forms by health card
    const filteredForms = formList.filter(form => {
        if (form.healthCardNo) return form.healthCardNo.includes(searchText)
    }

    );

    // Delete a form
    const deleteForm = async (fileName) => {
        try {
            await AsyncStorage.removeItem(fileName);
            setFormList(prevList => prevList.filter(form => form.fileName !== fileName));
            alert('Form deleted successfully');
        } catch (error) {
            console.error("Error deleting form:", error);
        }
    };

    // Delete all local Forms
    const deleteAll = async () => {
        try {
            const keys = await AsyncStorage.getAllKeys();
            await AsyncStorage.multiRemove(keys);
            alert('All locally stored forms deleted');
            loadForms();
        } catch (error) {
            console.error("Error deleting all forms:", error);
        }
    };

    const formatDate = (date) => {
        const month = date.getMonth() + 1; // Convert from 0 index
        const day = date.getDate();
        const year = date.getFullYear();
        return `${month < 10 ? '0' + month : month}/${day < 10 ? '0' + day : day}/${year}`;
    };
    const navigateBack = () => {
        if (lastPage) {
            switchPage(lastPage);
        } else {
            switchPage('PatientForm');
        }
    };
    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Manage Forms</Text>

            <View>
                <TextInput
                    style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
                    placeholder="Search by Health Card Number"
                    value={searchText}
                    onChangeText={setSearchText}
                />

                {formList.length == 0 ? (
                    <Text style={s.normalText}>No items stored locally!</Text>
                ) : null}
                {filteredForms.length == 0 && formList.length != 0 ? (
                    <Text style={s.normalText}>No items match the search!</Text>
                ) : null}

                {filteredForms.map(item => {
                    console.log(item)
                    return (
                        <View key={item.fileName} style={{ padding: 10, borderBottomWidth: 1 }}>
                            <Text>Patient Health Card #: {item.healthCardNo}</Text>
                            <Text>Date of Appointment: {formatDate(item.formattedDate)}</Text>
                            <Text>{item.registration}</Text>
                            <View style={{flexDirection: 'row'}}>
                                <TouchableOpacity onPress={() => deleteForm(item.fileName)}>
                                    <Text style={{ color: 'red', marginLeft: 10 }}>Delete</Text>
                                </TouchableOpacity>
                                {isAuthenticated && (
                                    <TouchableOpacity onPress={() => 
                                        switchPage(item.registration == 'Registration' ? 'patientform' : 'Questionnaire',
                                        { filename: item.fileName })}
                                    >
                                        <Text style={{ color: '#1895c7', marginLeft: 20 }}>Upload</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    );
                })

                }

                <View style={s.row}>
                    <TouchableOpacity onPress={navigateBack}>
                        <Text style={s.normalButton}>Back to Form</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={deleteAll}>
                        <Text style={s.clearButton}>Delete All</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}