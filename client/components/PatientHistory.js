import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../util/config";
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    Platform,
} from "react-native";
import s from '../style';

const PatientHistory = ({ pageParams, switchPage }) => {
    const [patientId, setPatientId] = useState(null);
    const [patientName, setPatientName] = useState("");
    const [patientInfo, setPatientInfo] = useState({});
    const [questionnaires, setQuestionnaires] = useState([]);
    const [filteredQuestionnaires, setFilteredQuestionnaires] = useState([]);
    const [questionnairesLoading, setQuestionnairesLoading] = useState(true);
    const [patientLoading, setPatientLoading] = useState(true);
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
                else {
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
                    }
                }

            } catch (error) {
                console.error("Error retrieving patient data:", error);
            }
        };

        fetchStoredPatient();
    }, [pageParams]);


    // Fetch questionnaire data when patient ID is available
    useEffect(() => {
        if (!patientId) return;

        const fetchPatientData = async () => {
            try {
                setPatientLoading(true);
                const token = await AsyncStorage.getItem("token");

                const response = await fetch(
                    API_URL + `/api/patient-data/patients/${patientId}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                const data = await response.json();

                if (response.ok && Array.isArray(data)) {
                    setPatientInfo(data[0]);

                } else {
                    console.error("Error fetching patient:", data.message);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setPatientLoading(false);
            }
        };


        const fetchQuestionnaires = async () => {
            try {
                setQuestionnairesLoading(true);
                const token = await AsyncStorage.getItem("token");

                const response = await fetch(
                    API_URL + `/api/patient-data/questionnaires/${patientId}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                const data = await response.json();

                if (response.ok && Array.isArray(data)) {
                    setQuestionnaires(data);
                    setFilteredQuestionnaires(data);
                } else {
                    //console.error("Error fetching questionnaires:", data.message);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setQuestionnairesLoading(false);
            }
        };
        fetchPatientData();
        fetchQuestionnaires();
    }, [patientId]);

    // Expand questionnaire details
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
                    API_URL + `/api/patient-data/questionnaires/${patientId}/${id}`,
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

    // Clear filter
    const clearFilter = () => {
        setStartDate("");
        setEndDate("");
        setFilteredQuestionnaires(questionnaires);
    };

    const renderExpandedQuestionnaire = (expandedData) => {
        return (
            <View style={styles.expandedView}>
                {/* Main Questions */}
                <Text style={styles.expandedText}>
                    Loss of Vision: {expandedData.lossofvision ? "Yes" : "No"}
                </Text>

                {/* Subquestions for 'Loss of Vision' */}
                {expandedData.lossofvision && (
                    <>
                        <Text style={styles.expandedText}>
                            Eye with Loss: {expandedData.eyewithloss || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Loss of Vision Onset: {expandedData.lossofvisiononset || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Loss of Vision Pain: {expandedData.lossofvisionpain ? "Yes" : "No"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Loss of Vision Duration: {expandedData.lossofvisionduration || "N/A"}
                        </Text>
                    </>
                )}

                {/* Main Questions */}
                <Text style={styles.expandedText}>
                    Redness: {expandedData.redness ? "Yes" : "No"}
                </Text>

                {/* Subquestions for 'Redness' */}
                {expandedData.redness && (
                    <>
                        <Text style={styles.expandedText}>
                            Eye with Redness: {expandedData.eyewithredness || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Redness Onset: {expandedData.rednessonset || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Redness Pain: {expandedData.rednesspain ? "Yes" : "No"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Redness Duration: {expandedData.rednessduration || "N/A"}
                        </Text>
                    </>
                )}

                {/* Main Questions */}
                <Text style={styles.expandedText}>
                    Watering: {expandedData.watering ? "Yes" : "No"}
                </Text>

                {/* Subquestions for 'Watering' */}
                {expandedData.watering && (
                    <>
                        <Text style={styles.expandedText}>
                            Eye with Watering: {expandedData.eyewithwatering || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Watering Onset: {expandedData.wateringonset || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Watering Pain: {expandedData.wateringpain ? "Yes" : "No"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Watering Duration: {expandedData.wateringduration || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Watering Discharge: {expandedData.wateringdischarge || "N/A"}
                        </Text>
                    </>
                )}

                {/* Main Questions */}
                <Text style={styles.expandedText}>
                    Itching: {expandedData.itching ? "Yes" : "No"}
                </Text>

                {/* Subquestions for 'Itching' */}
                {expandedData.itching && (
                    <>
                        <Text style={styles.expandedText}>
                            Eye with Itching: {expandedData.eyewithitching || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Itching Duration: {expandedData.itchingduration || "N/A"}
                        </Text>
                    </>
                )}

                {/* Main Questions */}
                <Text style={styles.expandedText}>
                    Pain: {expandedData.pain ? "Yes" : "No"}
                </Text>

                {/* Subquestions for 'Pain' */}
                {expandedData.pain && (
                    <>
                        <Text style={styles.expandedText}>
                            Eye with Pain: {expandedData.eyewithpain || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Pain Onset: {expandedData.painonset || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Pain Duration: {expandedData.painduration || "N/A"}
                        </Text>
                    </>
                )}

                {/* Other fields */}
                <Text style={styles.expandedText}>
                    Hypertension: {expandedData.hypertension ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Diabetes Mellitus: {expandedData.diabetesmellitus ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Heart Diseases: {expandedData.heartdiseaes ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Drop Allergy: {expandedData.dropallergy ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Tablet Allergy: {expandedData.tabletallergy ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Seasonal Allergy: {expandedData.seasonalallergy ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Contact Lenses: {expandedData.contactlenses ? "Yes" : "No"}
                </Text>

                {/* Subquestions for Contact Lenses */}
                {expandedData.contactlenses && (
                    <>
                        <Text style={styles.expandedText}>
                            Contact Lenses Duration: {expandedData.contactlensesduration || "N/A"}
                        </Text>
                        <Text style={styles.expandedText}>
                            Contact Lenses Frequency: {expandedData.contactlensesfrequency || "N/A"}
                        </Text>
                    </>
                )}

                <Text style={styles.expandedText}>
                    Cataract or Injury: {expandedData.cataractorinjurty ? "Yes" : "No"}
                </Text>
                <Text style={styles.expandedText}>
                    Retinal Lasers: {expandedData.retinallasers ? "Yes" : "No"}
                </Text>
            </View>
        );
    };


    if (!patientId || !patientName) {
        return (
            <View style={s.fitAreaContainer}>
                <Text style={styles.errorText}>No patient data found. Please go back and select a patient.</Text>
                <TouchableOpacity onPress={() => switchPage("PatientList")}>
                    <Text style={s.normalButton}>Return to Patient List</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={s.fitAreaContainer}>

            <Text style={s.title}>Patient Data</Text>

            <TouchableOpacity onPress={() => switchPage("PatientList")}>
                <Text style={s.normalButton}>Return to Patient List</Text>
            </TouchableOpacity>

            <ScrollView
                style={s.scrollContainer}
                contentContainerStyle={s.makeCenter}
                keyboardShouldPersistTaps='handled'
                keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            >

                {patientLoading ? (
                    <ActivityIndicator size="large" color="#6200ee" />
                ) : (
                    <View style={styles.card}>
                        <View style={styles.patientInfo}>
                            <Text style={styles.label}>Name: <Text style={styles.value}>{patientInfo.fullname || "N/A"}</Text></Text>
                            <Text style={styles.label}>Health Card #: <Text style={styles.value}>{patientInfo.healthcardno || "N/A"}</Text></Text>
                            <Text style={styles.label}>Gender: <Text style={styles.value}>{patientInfo.gender || "N/A"}</Text></Text>
                            <Text style={styles.label}>Height (cm): <Text style={styles.value}>{patientInfo.height || "N/A"}</Text></Text>
                            <Text style={styles.label}>Weight (kg): <Text style={styles.value}>{patientInfo.weight || "N/A"}</Text></Text>
                            <Text style={styles.label}>Date of Birth: <Text style={styles.value}>{patientInfo.dateofbirth || "N/A"}</Text></Text>
                            <Text style={styles.label}>Language: <Text style={styles.value}>{patientInfo.language || "N/A"}</Text></Text>
                            <Text style={styles.label}>Home Location: <Text style={styles.value}>{patientInfo.homelocation || "N/A"}</Text></Text>
                            <Text style={styles.label}>Phone: <Text style={styles.value}>{patientInfo.phonenumber || "N/A"}</Text></Text>
                            <Text style={styles.label}>Email: <Text style={styles.value}>{patientInfo.email || "N/A"}</Text></Text>
                            <Text style={styles.label}>Relative Contact: <Text style={styles.value}>{patientInfo.relativecontactname || "N/A"} ({patientInfo.relativecontactphone || "N/A"})</Text></Text>
                        </View>
                    </View>
                )}

                <Text style={s.sectionTitle}>Questionnaire History for {patientName}</Text>


                <View style={styles.dateFiltersContainer}>
                    <View style={styles.dateInputWrapper}>
                        <Text style={styles.dateLabel}>Start Date: (YYYY-MM-DD)</Text>
                        <TextInput
                            style={styles.dateInput}
                            placeholder="YYYY-MM-DD"
                            value={startDate}
                            onChangeText={setStartDate}
                        />
                    </View>
                    <View style={styles.dateInputWrapper}>
                        <Text style={styles.dateLabel}>End Date: (YYYY-MM-DD)</Text>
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
                    <TouchableOpacity onPress={applyFilter}>
                        <Text style={s.normalButton}>Apply Filter</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={clearFilter}
                    >
                        <Text style={s.normalButton}>Clear Filter</Text>
                    </TouchableOpacity>
                </View>

                {questionnairesLoading ? (
                    <ActivityIndicator size="large" color="#6200ee" />
                ) : (
                    <>
                        {/*<FlatList
                            data={filteredQuestionnaires}
                            keyExtractor={(item, index) => String(item?.id || index)}
                            renderItem={({ item }) => {
                                // Ensure proper date formatting
                                const formattedDate = item.date
                                    ? new Date(item.date).toISOString().slice(0, 10) // Extract YYYY-MM-DD
                                    : "No Date";

                                return (
                                    <View>
                                        
                                        <TouchableOpacity
                                            style={styles.questionnaireCard}
                                            onPress={() => toggleExpand(item.id)}
                                        >
                                            <Text style={styles.title}>
                                                {`Questionnaire ${item.id} - ${formattedDate}`}
                                            </Text>
                                        </TouchableOpacity>

                                        
                                        {expandedId === item.id && expandedData[item.id] && renderExpandedQuestionnaire(expandedData[item.id])}
                                    </View>
                                );
                            }}
                        />*/}
                        
                        {filteredQuestionnaires.map(item => {
                            
                            const formattedDate = item.date
                                    ? new Date(item.date).toISOString().slice(0, 10) // Extract YYYY-MM-DD
                                    : "No Date";
                            
                            return (
                                <View>
                                        <TouchableOpacity
                                            style={styles.questionnaireCard}
                                            onPress={() => toggleExpand(item.id)}
                                        >
                                            <Text style={styles.title}>
                                                {`Questionnaire ${item.id} - ${formattedDate}`}
                                            </Text>
                                        </TouchableOpacity>
                                        {expandedId === item.id && expandedData[item.id] && renderExpandedQuestionnaire(expandedData[item.id])}
                                    </View>
                            );
                        })}
                        
                        
                    </>


                )}
                {questionnaires.length == 0 ? (
                    <Text style={s.normalText}>No questionnaires for this patient!</Text>
                ) : null}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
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
        backgroundColor: "#fff", // White background for the input
    },
    filterActionsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    questionnaireCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff", // White background for each questionnaire item
        borderRadius: 8,
        elevation: 3, // Light shadow for better card visibility
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333", // Dark text for readability
        marginBottom: 5,
    },
    expandedView: {
        marginTop: 10,
        padding: 10,
        backgroundColor: "#e8eaf6", // Light blue background for expanded data
        borderRadius: 8,
    },
    expandedText: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
    },
    errorText: {
        fontSize: 18,
        color: "#d32f2f", // Red color for error messages
        textAlign: "center",
        marginBottom: 20,
    },
    patientInfo: {
        marginBottom: 20,
        backgroundColor: "#fff", // White background for patient information section
        padding: 16,
        borderRadius: 8,
        elevation: 3, // Light shadow to separate the patient info section
    },
    label: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333", // Label text in bold for visibility
    },
    value: {
        fontSize: 16,
        color: "#666", // Light gray for patient info values
    },
    card: {
        margin: 5,
    }
});


export default PatientHistory;
