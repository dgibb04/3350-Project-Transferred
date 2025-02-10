// Questionnaire
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)

import {
    ScrollView,
    Text,
    TextInput,
    View,
    Platform,
    Alert,
    TouchableOpacity,
} from "react-native";
import { useState } from 'react';

const s = require('../style');
import { useAuth } from "../contexts/AuthContext";

const initialFormData = {
    glasses: '',
}


export default function Questionnaire({ switchPage }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';


    
    const [formData, setFormData] = useState(initialFormData);

    const [errorMessage, setErrorMessage] = useState("");

    // Update the state to align with the form inputs
    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleClearForm = () => {
        setFormData(initialFormData); // Reset form state
        setErrorMessage(""); // Clear any error messages
    }

    const handleSubmit = () => {
        
        /*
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
        */
    }

    return (
        <ScrollView
            style={s.scrollContainer}
            keyboardShouldPersistTaps='handled'
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
            <Text style={s.heading}>Patient Questionnaire</Text>
            
            {/* Return to previous page based on logged in state */}
            <TouchableOpacity onPress={() => switchPage(returnTo)}>
                <Text style={s.normalButton}>Back</Text>
            </TouchableOpacity>
            

            <View style={s.inputGroup}>
                <Text style={s.label}>Glasses?</Text>
                <TextInput
                    style={s.input}
                    value={formData.glasses}
                    onChangeText={(value) => handleChange("glasses", value)}
                />
            </View>










            <TouchableOpacity onPress={handleSubmit}>
                <Text style={s.normalButton}>Submit</Text>
            </TouchableOpacity>



        </ScrollView>
    );

}