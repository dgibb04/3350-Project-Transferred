import React from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PatientList = ({ switchPage }) => {
    const mockPatients = [
        { id: 1, name: "John Doe" },
        { id: 2, name: "Jane Smith" },
        { id: 3, name: "Robert Brown" },
    ];

    // Save selected patient to AsyncStorage and navigate to PatientHistory
    const handlePatientClick = async (patientId, patientName) => {
        const patientData = { patientId, patientName };

        // Save patient data to AsyncStorage
        await AsyncStorage.setItem("selectedPatient", JSON.stringify(patientData));

        // Navigate to the PatientHistory page
        switchPage("PatientHistory", patientData);
    };

    // Clear saved patient data from AsyncStorage
    const clearSavedPatient = async () => {
        await AsyncStorage.removeItem("selectedPatient");
        alert("Saved patient data cleared!");
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Patient List</Text>

            {/* List of patients */}
            <FlatList
                data={mockPatients}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.patientCard}
                        onPress={() => handlePatientClick(item.id, item.name)}
                    >
                        <Text style={styles.patientName}>{item.name}</Text>
                    </TouchableOpacity>
                )}
            />

            {/* Clear data button */}
            <TouchableOpacity
                style={styles.clearButton}
                onPress={clearSavedPatient}
            >
                <Text style={styles.clearButtonText}>Clear Saved Patient Data</Text>
            </TouchableOpacity>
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
