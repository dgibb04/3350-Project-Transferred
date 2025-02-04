import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
} from "react-native";

const PatientHistory = ({ switchPage, patientId, patientName }) => {
  const [localPatientId, setLocalPatientId] = useState(patientId);
  const [localPatientName, setLocalPatientName] = useState(patientName);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedVisit, setExpandedVisit] = useState(null);
    // Mock data for visits
    const mockVisits = {
        1: [
            { id: "v1", date: "2023-04-10", reason: "Blood Test", details: { labResults: "Normal", medications: "None", diagnoses: "Healthy" } },
            { id: "v2", date: "2023-01-15", reason: "Routine Checkup", details: { labResults: "Pending", medications: "Vitamin D", diagnoses: "Deficiency" } },
        ],
        2: [
            { id: "v3", date: "2023-03-20", reason: "Follow-Up", details: { labResults: "Improved", medications: "Antibiotics", diagnoses: "Infection Cleared" } },
        ],
        3: [
            { id: "v4", date: "2023-05-01", reason: "X-Ray", details: { labResults: "Clear", medications: "None", diagnoses: "No Issues" } },
        ],
    };

    // Retrieve stored patient data on mount if not provided
    useEffect(() => {
      const fetchPatientData = async () => {
          if (!patientId || !patientName) {
              const storedPatient = await AsyncStorage.getItem("selectedPatient");
              if (storedPatient) {
                  const { patientId, patientName } = JSON.parse(storedPatient);
                  setLocalPatientId(patientId);
                  setLocalPatientName(patientName);
              }
          }
      };

      fetchPatientData();
    }, [patientId, patientName]);

    // Helper function to validate a date
    const isValidDate = (date) => {
        const regex = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD format
        if (!regex.test(date)) return false;
        const parsedDate = new Date(date);
        return (
            parsedDate instanceof Date &&
            !isNaN(parsedDate) &&
            date === parsedDate.toISOString().split("T")[0]
        );
    };

    // Apply date filter
    const applyFilter = () => {
        const validStartDate = isValidDate(startDate) ? new Date(startDate) : null;
        const validEndDate = isValidDate(endDate) ? new Date(endDate) : null;

        const filtered = mockVisits[localPatientId].filter((visit) => {
            const visitDate = new Date(visit.date);
            const isAfterStart = !validStartDate || visitDate >= validStartDate;
            const isBeforeEnd = !validEndDate || visitDate <= validEndDate;
            return isAfterStart && isBeforeEnd;
        });

        setFilteredVisits(filtered);
    };

    // Clear the filter
    const clearFilter = () => {
        setStartDate("");
        setEndDate("");
        setFilteredVisits(mockVisits[localPatientId]);
    };

    // Initialize visits for the specific patient
    useEffect(() => {
      if (localPatientId) {
          setFilteredVisits(mockVisits[localPatientId] || []);
      }
  }, [localPatientId]);

  if (!localPatientId || !localPatientName) {
      return (
          <View style={styles.container}>
              <Text style={styles.errorText}>No patient data found. Please go back and select a patient.</Text>
              <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => switchPage("PatientList")}
              >
                  <Text style={styles.backButtonText}>Return to Patient List</Text>
              </TouchableOpacity>
          </View>
      );
  }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>History for {localPatientName || patientName || "Unknown Patient"}</Text>


            {/* Date Filters */}
            <View style={styles.dateFiltersContainer}>
                <View style={styles.dateInputWrapper}>
                    <Text style={styles.dateLabel}>Start Date:</Text>
                    <TextInput
                        style={styles.dateInput}
                        placeholder="YYYY-MM-DD"
                        value={startDate}
                        onChangeText={setStartDate}
                    />
                </View>
                <View style={styles.dateInputWrapper}>
                    <Text style={styles.dateLabel}>End Date:</Text>
                    <TextInput
                        style={styles.dateInput}
                        placeholder="YYYY-MM-DD"
                        value={endDate}
                        onChangeText={setEndDate}
                    />
                </View>
            </View>

            {/* Filter Actions */}
            <View style={styles.filterActionsContainer}>
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={applyFilter}
                >
                    <Text style={styles.filterButtonText}>Apply Filter</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, styles.clearButton]}
                    onPress={clearFilter}
                >
                    <Text style={styles.filterButtonText}>Clear Filter</Text>
                </TouchableOpacity>
            </View>

            {/* Filtered Visit List */}
            <FlatList
                data={filteredVisits}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.visitCard}
                        onPress={() => setExpandedVisit(expandedVisit === item.id ? null : item.id)}
                    >
                        <Text>Date: {item.date}</Text>
                        <Text>Reason: {item.reason}</Text>

                        {expandedVisit === item.id && (
                            <>
                                <Text>Lab Results: {item.details.labResults}</Text>
                                <Text>Medications: {item.details.medications}</Text>
                                <Text>Diagnoses: {item.details.diagnoses}</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}
            />

            {/* Return to Patient List */}
            <TouchableOpacity
                style={styles.homeButton}
                onPress={async () => {
                    try {
                        // Clear saved patient data from AsyncStorage
                        await AsyncStorage.removeItem("selectedPatient");

                        // Navigate back to PatientList
                        switchPage("PatientList");
                    } catch (error) {
                        console.error("Error clearing patient data:", error);
                    }
                }}
              >
                <Text style={styles.homeButtonText}>Return to Patient List</Text>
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
    dateFiltersContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    dateInputWrapper: {
        flex: 1,
        marginHorizontal: 5,
    },
    dateLabel: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
    },
    dateInput: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        backgroundColor: "#fff",
    },
    filterActionsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    filterButton: {
        flex: 1,
        padding: 12,
        marginHorizontal: 5,
        backgroundColor: "#6200ee",
        borderRadius: 8,
        alignItems: "center",
    },
    clearButton: {
        backgroundColor: "#ff4444",
    },
    filterButtonText: {
        color: "#ffffff",
        fontSize: 16,
    },
    visitCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
    },
    homeButton: {
        padding: 16,
        backgroundColor: "#6200ee",
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "stretch",
        marginTop: 10,
    },
    homeButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold",
    },
});

export default PatientHistory;
