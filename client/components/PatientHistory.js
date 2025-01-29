import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
} from "react-native";

const PatientHistory = ({ navigation }) => {
    const [startDate, setStartDate] = useState(""); // Start date input
    const [endDate, setEndDate] = useState(""); // End date input
    const [filteredPatients, setFilteredPatients] = useState([]); // Filtered patients

    // Mock patient data
    const mockPatients = [
        {
            id: 1,
            name: "John Doe",
            visits: [
                { id: "v1", date: "2023-04-10", reason: "Blood Test" },
                { id: "v2", date: "2023-01-15", reason: "Routine Checkup" },
            ],
        },
        {
            id: 2,
            name: "Jane Smith",
            visits: [
                { id: "v3", date: "2023-03-20", reason: "Follow-Up" },
            ],
        },
        {
            id: 3,
            name: "Robert Brown",
            visits: [
                { id: "v4", date: "2023-05-01", reason: "X-Ray" },
            ],
        },
    ];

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

    // Apply the filter
    const applyFilter = () => {
        // Validate start and end dates
        const validStartDate = isValidDate(startDate) ? new Date(startDate) : null;
        const validEndDate = isValidDate(endDate) ? new Date(endDate) : null;

        const filtered = mockPatients.map((patient) => {
            const filteredVisits = patient.visits.filter((visit) => {
                const visitDate = new Date(visit.date);
                const isAfterStart = !validStartDate || visitDate >= validStartDate;
                const isBeforeEnd = !validEndDate || visitDate <= validEndDate;
                return isAfterStart && isBeforeEnd;
            });

            return { ...patient, visits: filteredVisits };
        }).filter((patient) => patient.visits.length > 0);

        setFilteredPatients(filtered);
    };

    // Clear the filter
    const clearFilter = () => {
        setStartDate("");
        setEndDate("");
        setFilteredPatients(mockPatients);
    };

    // Initialize the filtered patients on first render
    useEffect(() => {
        setFilteredPatients(mockPatients);
    }, []);

    return (
        <View style={styles.container}>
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

            {/* Filtered Patient List */}
            <FlatList
                data={filteredPatients}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.patientCard}>
                        <Text style={styles.patientName}>{item.name}</Text>
                        <Text>Visits:</Text>
                        {item.visits.map((visit) => (
                            <Text key={visit.id} style={styles.visitText}>
                                - {visit.date}: {visit.reason}
                            </Text>
                        ))}
                    </View>
                )}
            />

            {/* Return to Home Button */}
            <TouchableOpacity
                style={styles.homeButton}
                onPress={() => navigation.navigate("Home")}
            >
                <Text style={styles.homeButtonText}>Return to Home</Text>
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
    patientCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
    },
    patientName: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 5,
    },
    visitText: {
        fontSize: 14,
        marginLeft: 10,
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

