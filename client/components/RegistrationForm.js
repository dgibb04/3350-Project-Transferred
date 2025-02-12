// OLD

import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    Button,
    Platform,
    Alert,
    TouchableOpacity,
} from "react-native";
import { useState } from 'react';

const s = require('../style');

const initialFormData = {
    fullName: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    phone: "",
    email: "",
    occupation: "",
    language: "",
    emergencyContact: { name: "", relationship: "", phone: "" },
    insuranceProvider: "",
    eyeHealth: {
        glasses: false,
        glassesDuration: "",
        lastExam: "",
        symptoms: [],
        history: [],
        surgeries: "",
        computerUsage: "",
        familyHistory: "",
        sunglasses: false,
    },
    generalHealth: {
        chronicConditions: [],
        medications: "",
        allergies: { medications: "", environmental: "", other: "" },
        tobacco: { use: false, details: "" },
        alcohol: { use: false, details: "" },
        exercise: { regular: false, details: "" },
        weightChanges: "",
        sleepIssues: "",
        cardiovascularHistory: "",
        headaches: false,
    },
    lifestyle: {
        familyIllnesses: "",
        mobilityIssues: false,
        stressManagement: "",
        outdoorExposure: "",
        blueLightExposure: "",
    },
};

export default function RegistrationForm() {

    const [formData, setFormData] = useState(initialFormData);
    
    

    const [errorMessage, setErrorMessage] = useState("");
    
    // Checks that all fields are filled
    const isFormValid = (obj) => {
        for (let key in obj) {
            if (obj[key] === "" || obj[key] === null || obj[key] === undefined) {
                return false; // Field is empty
            } else if (typeof obj[key] === "object" && !Array.isArray(obj[key])) {
                if (!isFormValid(obj[key])) return false; // Check nested objects
            }
        }
        return true;
    };

    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleNestedChange = (section, field, value) => {
        setFormData({
            ...formData,
            [section]: {
                ...formData[section],
                [field]: value,
            },
        });
    };

    const handleSubmit =  () => {
        
        if (!isFormValid(formData.generalHealth)) {
            setErrorMessage("Please fill out all required fields before submitting.");
        } else {
            setErrorMessage("");
            console.log("Form submitted successfully", formData);
            
            if (Platform.OS === 'web') {
                alert(
                    "Success: " +  
                    "Form submitted successfully!"
                );
            } else {
                Alert.alert(
                    "Success", 
                    "Form submitted successfully!", 
                    [{ text: "OK" }] // Dismiss alert on "OK" press
                );
            }
        }

        
        // Send the form data to the server or store locally if the user is offline
        /*
        
        if (canSendToServer) {
            // Send the data to the server
            try {
                const response = await fetch("https://your-server-api.com/submit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData),
                });
                if (response.ok) {
                    Alert.alert("Success", "Form submitted and saved successfully!");
                } else {
                    Alert.alert("Error", "Failed to submit the form. Please try again.");
                }
            } catch (error) {
                Alert.alert("Error", "Failed to connect to the server.");
            }
        } else {
            // Store the data locally
            try {
                await AsyncStorage.setItem("formData", JSON.stringify(formData));
                Alert.alert("Success", "Form data saved locally.");
            } catch (error) {
                Alert.alert("Error", "Failed to save data locally.");
            }
        }
            
        */
    };
    
    const handleReset = () => {
        setFormData(initialFormData); // Reset form state
        setErrorMessage(""); // Clear any error messages
    };


    return (
        <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps='handled'
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
            <Text style={styles.heading}>Demographic Information</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                    style={styles.input}
                    value={formData.fullName}
                    onChangeText={(value) => handleChange("fullName", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Date of Birth (YYYY-MM-DD)</Text>
                <TextInput
                    style={styles.input}
                    value={formData.dateOfBirth}
                    onChangeText={(value) => handleChange("dateOfBirth", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Gender</Text>
                <TextInput
                    style={styles.input}
                    value={formData.gender}
                    onChangeText={(value) => handleChange("gender", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Address</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.address}
                    onChangeText={(value) => handleChange("address", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone</Text>
                <TextInput
                    style={styles.input}
                    value={formData.phone}
                    onChangeText={(value) => handleChange("phone", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(value) => handleChange("email", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Occupation</Text>
                <TextInput
                    style={styles.input}
                    value={formData.occupation}
                    onChangeText={(value) => handleChange("occupation", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Preferred Language</Text>
                <TextInput
                    style={styles.input}
                    value={formData.language}
                    onChangeText={(value) => handleChange("language", value)}
                />
            </View>

            <Text style={styles.heading}>Emergency Contact</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                    style={styles.input}
                    value={formData.emergencyContact.name}
                    onChangeText={(value) => handleNestedChange("emergencyContact", "name", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Relationship</Text>
                <TextInput
                    style={styles.input}
                    value={formData.emergencyContact.relationship}
                    onChangeText={(value) => handleNestedChange("emergencyContact", "relationship", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone</Text>
                <TextInput
                    style={styles.input}
                    value={formData.emergencyContact.phone}
                    onChangeText={(value) => handleNestedChange("emergencyContact", "phone", value)}
                />
            </View>

            <Text style={styles.heading}>Insurance</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Insurance Provider</Text>
                <TextInput
                    style={styles.input}
                    value={formData.insuranceProvider}
                    onChangeText={(value) => handleChange("insuranceProvider", value)}
                />
            </View>














            <Text style={styles.heading}>Eye Health</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Do you wear glasses?</Text>
                <TextInput
                    testID="glasses-input"
                    style={styles.input}
                    value={formData.eyeHealth.glasses.toString()}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "glasses", value === 'true')}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>How long have you worn glasses?</Text>
                <TextInput
                    style={styles.input}
                    value={formData.eyeHealth.glassesDuration}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "glassesDuration", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Last Eye Exam (YYYY-MM-DD)</Text>
                <TextInput
                    style={styles.input}
                    value={formData.eyeHealth.lastExam}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "lastExam", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Symptoms</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.eyeHealth.symptoms.join(", ")}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "symptoms", value.split(", "))}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Eye Health History</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.eyeHealth.history.join(", ")}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "history", value.split(", "))}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Surgeries</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.eyeHealth.surgeries}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "surgeries", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Computer Usage (Hours per day)</Text>
                <TextInput
                    style={styles.input}
                    value={formData.eyeHealth.computerUsage}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "computerUsage", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Family Eye Health History</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.eyeHealth.familyHistory}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "familyHistory", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Do you wear sunglasses regularly?</Text>
                <TextInput
                    style={styles.input}
                    value={formData.eyeHealth.sunglasses.toString()}
                    onChangeText={(value) => handleNestedChange("eyeHealth", "sunglasses", value === 'true')}
                />
            </View>

















            <Text style={styles.heading}>General Health</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Chronic Conditions</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.chronicConditions.join(", ")}
                    onChangeText={(value) => handleNestedChange("generalHealth", "chronicConditions", value.split(", "))}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Medications</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.medications}
                    onChangeText={(value) => handleNestedChange("generalHealth", "medications", value)}
                />
            </View>

            <Text style={styles.subheading}>Allergies</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Medication Allergies</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.allergies.medications}
                    onChangeText={(value) => handleNestedChange("generalHealth", "allergies", { ...formData.generalHealth.allergies, medications: value })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Environmental Allergies</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.allergies.environmental}
                    onChangeText={(value) => handleNestedChange("generalHealth", "allergies", { ...formData.generalHealth.allergies, environmental: value })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Other Allergies</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.allergies.other}
                    onChangeText={(value) => handleNestedChange("generalHealth", "allergies", { ...formData.generalHealth.allergies, other: value })}
                />
            </View>

            <Text style={styles.subheading}>Lifestyle Factors</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Tobacco Use</Text>
                <TextInput
                    style={styles.input}
                    value={formData.generalHealth.tobacco.use.toString()}
                    onChangeText={(value) => handleNestedChange("generalHealth", "tobacco", { ...formData.generalHealth.tobacco, use: value === 'true' })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Tobacco Details</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.tobacco.details}
                    onChangeText={(value) => handleNestedChange("generalHealth", "tobacco", { ...formData.generalHealth.tobacco, details: value })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Alcohol Use</Text>
                <TextInput
                    style={styles.input}
                    value={formData.generalHealth.alcohol.use.toString()}
                    onChangeText={(value) => handleNestedChange("generalHealth", "alcohol", { ...formData.generalHealth.alcohol, use: value === 'true' })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Alcohol Details</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.alcohol.details}
                    onChangeText={(value) => handleNestedChange("generalHealth", "alcohol", { ...formData.generalHealth.alcohol, details: value })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Exercise Regularly</Text>
                <TextInput
                    style={styles.input}
                    value={formData.generalHealth.exercise.regular.toString()}
                    onChangeText={(value) => handleNestedChange("generalHealth", "exercise", { ...formData.generalHealth.exercise, regular: value === 'true' })}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Exercise Details</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.exercise.details}
                    onChangeText={(value) => handleNestedChange("generalHealth", "exercise", { ...formData.generalHealth.exercise, details: value })}
                />
            </View>

            <Text style={styles.subheading}>Additional Health Concerns</Text>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Weight Changes</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.weightChanges}
                    onChangeText={(value) => handleNestedChange("generalHealth", "weightChanges", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Sleep Issues</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.sleepIssues}
                    onChangeText={(value) => handleNestedChange("generalHealth", "sleepIssues", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Cardiovascular History</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={formData.generalHealth.cardiovascularHistory}
                    onChangeText={(value) => handleNestedChange("generalHealth", "cardiovascularHistory", value)}
                />
            </View>

            <View style={styles.inputGroup}>
                <Text style={styles.label}>Do you experience frequent headaches?</Text>
                <TextInput
                    style={styles.input}
                    value={formData.generalHealth.headaches.toString()}
                    onChangeText={(value) => handleNestedChange("generalHealth", "headaches", value === 'true')}
                />
            </View>







            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}


            <TouchableOpacity onPress={handleSubmit}>
                <Text style={s.normalButton}>Submit Form</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset}>
                <Text style={s.normalButton}>Reset Form</Text>
            </TouchableOpacity>
        </ScrollView >
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: "#f9f9f9",
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
    },
    subheading: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 24,
        marginBottom: 12,
    },
    row: {
        flexDirection: "column",
    },
    twoColumn: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    column: {
        flex: 1,
        marginHorizontal: 8,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        color: "#555",
        marginBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        backgroundColor: "#fff",
        fontSize: 16,
    },
    errorText: {
        color: 'red',
    }
});