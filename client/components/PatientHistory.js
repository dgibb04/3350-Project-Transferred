import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";

const PatientHistory = ({ pageParams, switchPage }) => {
    const [patientId, setPatientId] = useState(null);
    const [patientName, setPatientName] = useState("");
    const [questionnaires, setQuestionnaires] = useState([]);
    const [filteredQuestionnaires, setFilteredQuestionnaires] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [expandedData, setExpandedData] = useState({});
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        const fetchStoredPatient = async () => {
            try {
                let patientData = null;
    
                // use parameter data
                if (pageParams?.patientId && pageParams?.patientName) {
                    patientData = {
                        patientId: pageParams.patientId,
                        patientName: pageParams.patientName,
                    };
    
                    //set data 
                    setPatientId(patientData.patientId);
                    setPatientName(patientData.patientName);
    
                    // save to storage (for reload of page)
                    await AsyncStorage.setItem("selectedPatient", JSON.stringify(patientData));
                }
                else{
                    // if no parameters, fallback to locally saved
                    const storedPatient = await AsyncStorage.getItem("selectedPatient");
                    if (storedPatient) {
                        patientData = JSON.parse(storedPatient);
                    }
    
                //set data if exists
                if (patientData?.patientId) {
                    setPatientId(patientData.patientId);
                    setPatientName(patientData.patientName);
                } else {
                    console.error("No valid patient data found!");
                }}
                
            } catch (error) {
                console.error("Error retrieving patient data:", error);
            }
        };
    
        fetchStoredPatient();
    }, [pageParams]); 
    

    // 🔹 Fetch questionnaire data when patient ID is available
    useEffect(() => {
        if (!patientId) return;

        const fetchQuestionnaires = async () => {
            try {
                setLoading(true);
                const token = await AsyncStorage.getItem("token");
                
                const response = await fetch(
                    `http://localhost:5000/api/patient-data/questionnaires/${patientId}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                const data = await response.json();
                console.log("Fetched Questionnaires:", data); // Debugging

                if (response.ok && Array.isArray(data)) {
                    setQuestionnaires(data);
                    setFilteredQuestionnaires(data);
                } else {
                    console.error("Error fetching questionnaires:", data.message);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchQuestionnaires();
    }, [patientId]);

    // 🔹 Expand questionnaire details
    const toggleExpand = async (id) => {
        if (expandedId === id) {
            setExpandedId(null);
            return;
        }

        setExpandedId(id);

        if (!expandedData[id]) {
            try {
                const token = await AsyncStorage.getItem("token");
                const response = await fetch(
                    `http://localhost:5000/api/patient-data/questionnaires/${patientId}/${id}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                const data = await response.json();

                if (response.ok) {
                    setExpandedData((prev) => ({ ...prev, [id]: data }));
                } else {
                    console.error("Error fetching expanded questionnaire:", data.message);
                }
            } catch (error) {
                console.error("Error:", error);
            }
        }
    };

    // 🔹 Validate date input format
    const isValidDate = (date) => {
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        return regex.test(date);
    };

    // 🔹 Apply date filters
    const applyFilter = () => {
        const validStartDate = isValidDate(startDate) ? new Date(startDate) : null;
        const validEndDate = isValidDate(endDate) ? new Date(endDate) : null;

        const filtered = questionnaires.filter((item) => {
            const examDate = new Date(item.date);
            return (!validStartDate || examDate >= validStartDate) &&
                   (!validEndDate || examDate <= validEndDate);
        });

        setFilteredQuestionnaires(filtered);
    };

    // 🔹 Clear filter
    const clearFilter = () => {
        setStartDate("");
        setEndDate("");
        setFilteredQuestionnaires(questionnaires);
    };

    if (!patientId || !patientName) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>No patient data found. Please go back and select a patient.</Text>
                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => switchPage("PatientList")}
                >
                    <Text style={styles.homeButtonText}>Return to Patient List</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Questionnaire History for {patientName}</Text>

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
                <TouchableOpacity style={styles.filterButton} onPress={applyFilter}>
                    <Text style={styles.filterButtonText}>Apply Filter</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, styles.clearButton]}
                    onPress={clearFilter}
                >
                    <Text style={styles.filterButtonText}>Clear Filter</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#6200ee" />
            ) : (
                <FlatList
                    data={filteredQuestionnaires}
                    keyExtractor={(item, index) => String(item?.id || index)}
                    renderItem={({ item }) => {
                        // Ensure proper date formatting
                        const formattedDate = item.date
                            ? new Date(item.date).toISOString().slice(0, 10) // Extract YYYY-MM-DD
                            : "No Date";

                        return (
                            <View>
                                {/* Questionnaire List Item */}
                                <TouchableOpacity
                                    style={styles.questionnaireCard}
                                    onPress={() => toggleExpand(item.id)}
                                >
                                    <Text style={styles.title}>
                                        {`Questionnaire ${item.id} - ${formattedDate}`}
                                    </Text>
                                </TouchableOpacity>

                                {/* Expanded Questionnaire Details */}
                                {expandedId === item.id && expandedData[item.id] && (
                                    <View style={styles.expandedView}>
                                        <Text style={styles.expandedText}>
                                            Symptoms: {expandedData[item.id].symptoms || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Eye Health History: {expandedData[item.id].eyehealthhistory || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Glasses: {expandedData[item.id].glasses ? "Yes" : "No"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Family Eye Health History: {expandedData[item.id].familyeyehealthhistory || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Chronic Conditions: {expandedData[item.id].chronicconditions || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Medications: {expandedData[item.id].medications || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Medication Allergies: {expandedData[item.id].medicationallergies || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Environmental Allergies: {expandedData[item.id].environmentalallergies || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Tobacco Use: {expandedData[item.id].tobacco ? "Yes" : "No"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Alcohol Consumption: {expandedData[item.id].alcohol ? "Yes" : "No"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Exercise: {expandedData[item.id].exercise ? "Yes" : "No"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Weight Changes: {expandedData[item.id].weightchanges || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Sleep Issues: {expandedData[item.id].sleepissues || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Cardiovascular History: {expandedData[item.id].cardiovascularhistory || "No Data"}
                                        </Text>
                                        <Text style={styles.expandedText}>
                                            Headaches: {expandedData[item.id].headaches ? "Yes" : "No"}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        );
                    }}
                />
            )}
            {/* Navigation Buttons */}
            <TouchableOpacity
                style={styles.navigationButton}
                onPress={() => switchPage("PatientList")}
            >
                <Text style={styles.navigationButtonText}>Return to Patient List</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.navigationButton, styles.homeButton]}
                onPress={() => switchPage("healthprodash")}
            >
                <Text style={styles.navigationButtonText}>Return to Home</Text>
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
        textAlign: "center",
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
        fontWeight: "bold",
    },
    questionnaireCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: "#666",
    },
    expandedView: {
        marginTop: 10,
        padding: 10,
        backgroundColor: "#e8eaf6",
        borderRadius: 8,
    },
    expandedText: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
    },
    expandButton: {
        marginTop: 10,
        padding: 10,
        backgroundColor: "#6200ee",
        borderRadius: 8,
        alignItems: "center",
    },
    expandButtonText: {
        color: "#ffffff",
        fontSize: 16,
    },
    navigationButton: {
        padding: 16,
        backgroundColor: "#6200ee",
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
    },
    homeButton: {
        backgroundColor: "#ff5722",
    },
    navigationButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold",
    },
    errorText: {
        fontSize: 18,
        color: "#d32f2f",
        textAlign: "center",
        marginBottom: 20,
    },
});


export default PatientHistory;
