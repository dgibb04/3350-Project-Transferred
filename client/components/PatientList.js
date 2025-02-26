import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { API_URL } from "../util/config";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PatientList = ({ switchPage}) => {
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
                console.log("Fetched Patients:", data);  // Debugging
    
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
    

    // Clear stored patient data
    const clearSavedPatient = async () => {
        await AsyncStorage.removeItem("selectedPatient");
        alert("Saved patient data cleared!");
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Patient List</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#6200ee" />
            ) : (
                
                <FlatList
                    data={patients.filter(Boolean)}  // Ensure no null/undefined values
                    keyExtractor={(item) => item.id.toString()}  // Use id directly, no fallback
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.patientCard}
                            onPress={() => handlePatientClick(item.id, item.name)}
                        >
                            <Text style={styles.patientName}>{item.name}</Text>
                        </TouchableOpacity>
                    )}
                />

            )}

            {/* Clear saved patient data */}
            <TouchableOpacity
                style={styles.clearButton}
                onPress={clearSavedPatient}
            >
                <Text style={styles.clearButtonText}>Clear Saved Patient Data</Text>
            </TouchableOpacity>

            {/* Back button */}
            <TouchableOpacity
                style={styles.homeButton}
                onPress={() => switchPage('healthprodash')}
            >
                <Text style={styles.clearButtonText}>Back</Text>
            </TouchableOpacity>
            
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
        padding: 16,
    },
    header: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 16,
    },
    patientCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
    },
    patientName: {
        fontSize: 18,
    },
    clearButton: {
        padding: 16,
        backgroundColor: "#ff4444",
        borderRadius: 8,
        alignItems: "center",
        marginTop: 20,
    },
    clearButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold",
    },
    homeButton: {
        padding: 16,
        backgroundColor: "#1895c7",
        borderRadius: 8,
        alignItems: "center",
        marginTop: 20,
    }
});

export default PatientList;
