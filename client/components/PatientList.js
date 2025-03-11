import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    Platform
} from "react-native";
import { API_URL } from "../util/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import s from "../style";

const PatientList = ({ switchPage }) => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch patients from backend
    useEffect(() => {
        const fetchPatients = async () => {
            try {
                setLoading(true);
                const token = await AsyncStorage.getItem("token");
                const response = await fetch(
                    API_URL + "/api/patient-data/patients",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                const data = await response.json();

                if (response.ok && Array.isArray(data)) {
                    setPatients(data);
                } else {
                    console.error("Error fetching patients:", data.message);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, []);


    //switch the page
    const handlePatientClick = async (id, name) => {
        const patientData = { patientId: id, patientName: name };
        switchPage("PatientHistory", patientData);
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Patient List</Text>

            <View style={s.row}>
                <TouchableOpacity onPress={() => switchPage('healthprodash')}>
                    <Text style={s.normalButton}>Back</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#6200ee" />
            ) : (

                <ScrollView
                    style={s.scrollContainer}
                    contentContainerStyle={s.makeCenter}
                    keyboardShouldPersistTaps='handled'
                    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                >
                    <Text style={s.normalText}>Click a patient to view more info.</Text>


                    {patients.filter(Boolean).map((item) => {
                        return (<TouchableOpacity
                            key={item.id.toString()}
                            style={s.patientCard}
                            onPress={() => handlePatientClick(item.id, item.name)}
                        >
                            <Text style={s.normalText}>{item.name}</Text>
                        </TouchableOpacity>)
                    })}
                </ScrollView>
            )}
        </View>
    );
};

export default PatientList;