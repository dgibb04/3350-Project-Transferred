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
import FormGenerator from "./FormGenerator";

import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from "../util/config";


const questions = {
    healthCardNo: {
        val: '',
        initialVal: '',
        questionText: 'Health Card No / Government ID:',
        required: true,
        type: 'string'
    }, // character varying(50) NOT NULL
    visionLoss: {
        val: '',
        initialVal: '',
        questionText: 'Loss of vision?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    visionLossEye: {
        val: '',
        initialVal: '',
        questionText: 'Which eye?',
        required: false,
        type: 'picker',
        items: ['', 'right', 'left', 'both']
    },
    visionLossOnset: {
        val: '',
        initialVal: '',
        questionText: 'Onset?',
        required: false,
        type: 'picker',
        items: ['', 'sudden', 'gradual']
    },
    visionLossPain: {
        val: '',
        initialVal: '',
        questionText: 'Pain?',
        required: false,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    visionLossDuration: {
        val: '',
        initialVal: '',
        questionText: 'Duration? (Years)',
        required: false,
        type: 'picker',
        items: ['', '<2', '2-5', '5+']
    },
    redness: {
        val: '',
        initialVal: '',
        questionText: 'Redness in eyes?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    rednessEye: {
        val: '',
        initialVal: '',
        questionText: 'Which eye?',
        required: false,
        type: 'picker',
        items: ['', 'right', 'left', 'both']
    },
    rednessOnset: {
        val: '',
        initialVal: '',
        questionText: 'Onset?',
        required: false,
        type: 'picker',
        items: ['', 'sudden', 'gradual']
    },
    rednessPain: {
        val: '',
        initialVal: '',
        questionText: 'Pain?',
        required: false,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    rednessDuration: {
        val: '',
        initialVal: '',
        questionText: 'Duration? (Weeks)',
        required: false,
        type: 'picker',
        items: ['', '<1', '1-4', '4+']
    },
    watering: {
        val: '',
        initialVal: '',
        questionText: 'Eye watering?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    wateringEye: {
        val: '',
        initialVal: '',
        questionText: 'Which eye?',
        required: false,
        type: 'picker',
        items: ['', 'right', 'left', 'both']
    },
    wateringOnset: {
        val: '',
        initialVal: '',
        questionText: 'Onset?',
        required: false,
        type: 'picker',
        items: ['', 'sudden', 'gradual']
    },
    wateringPain: {
        val: '',
        initialVal: '',
        questionText: 'Pain?',
        required: false,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    wateringDuration: {
        val: '',
        initialVal: '',
        questionText: 'Duration? (Weeks)',
        required: false,
        type: 'picker',
        items: ['', '<1', '1-4', '4+']
    },
    wateringType: {
        val: '',
        initialVal: '',
        questionText: 'Discharge type?',
        required: false,
        type: 'picker',
        items: ['', 'clear', 'sticky']
    },
    itching: {
        val: '',
        initialVal: '',
        questionText: 'Eye itching?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    itchingEye: {
        val: '',
        initialVal: '',
        questionText: 'Which eye?',
        required: false,
        type: 'picker',
        items: ['', 'right', 'left', 'both']
    },
    itchingDuration: {
        val: '',
        initialVal: '',
        questionText: 'Duration? (Weeks)',
        required: false,
        type: 'picker',
        items: ['', '<1', '1-4', '4+']
    },
    pain: {
        val: '',
        initialVal: '',
        questionText: 'Eye pain?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    painEye: {
        val: '',
        initialVal: '',
        questionText: 'Which eye?',
        required: false,
        type: 'picker',
        items: ['', 'right', 'left', 'both']
    },
    painOnset: {
        val: '',
        initialVal: '',
        questionText: 'Onset?',
        required: false,
        type: 'picker',
        items: ['', 'sudden', 'gradual']
    },
    painDuration: {
        val: '',
        initialVal: '',
        questionText: 'Duration? (Weeks)',
        required: false,
        type: 'picker',
        items: ['', '<1', '1-4', '4+']
    },
    HTN: {
        val: '',
        initialVal: '',
        questionText: 'HTN?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    DM: {
        val: '',
        initialVal: '',
        questionText: 'DM?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    heartDisease: {
        val: '',
        initialVal: '',
        questionText: 'Heart disease?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    allergyDrops: {
        val: '',
        initialVal: '',
        questionText: 'Allergic to any drops?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    allergyTablets: {
        val: '',
        initialVal: '',
        questionText: 'Allergic to any tablets? (Antibiotics etc)',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    allergySeasonal: {
        val: '',
        initialVal: '',
        questionText: 'Seasonal allergies?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    contactLenses: {
        val: '',
        initialVal: '',
        questionText: 'Do you use contact lenses?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    contactLensesLength: {
        val: '',
        initialVal: '',
        questionText: 'How long? (Years)',
        required: false,
        type: 'int'
    },
    contactLensesFrequency: {
        val: '',
        initialVal: '',
        questionText: 'Frequency?',
        required: false,
        type: 'picker',
        items: ['', 'daily', 'non-daily']
    },
    surgery: {
        val: '',
        initialVal: '',
        questionText: 'Have you had cataract surgery or surgery for an eye injury?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
    lasers: {
        val: '',
        initialVal: '',
        questionText: 'Have you had retinal laser surgery?',
        required: true,
        type: 'picker',
        items: ['', 'Yes', 'No']
    },
}


export default function Questionnaire({ switchPage }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';

    const [errorMessage, setErrorMessage] = useState("");

    // Update the state to align with the form inputs
    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleClearForm = () => {
        setFormData(initialFormData); // Reset form state
        setErrorMessage(""); // Clear any error messages
    }

    const handleSubmit = async (formData) => {
        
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

        // Send data to server or to local storage based on login state (auth)
        if (!isAuthenticated) {
            await saveOffline(formData);
        }
        else {
            // TODO: send to server
            const token = await AsyncStorage.getItem("token");

            const processedData = {
                ...formData,
                contactLensesLength: formData.contactLensesLength ? parseInt(formData.contactLensesLength, 10) : null,       
            };

            console.log("Sending questionnaire request with body: ", JSON.stringify(processedData));

            const response = await fetch(
                API_URL + "/api/patient-data/questionnaires",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(processedData),
                }
            );

            const result = await response.json();
        }
        console.log('Data submitted!');
        console.log(formData);
    }

    const saveOffline = async (formData) => {
        try {
            let date = new Date();
            date = date.toISOString().split('T')[0];
            const fileName = `${formData.healthCardNo}_${date}.json`;

            await AsyncStorage.setItem(fileName, JSON.stringify(formData));
            console.log(`Form data saved as ${fileName}`);
        } catch (error) {
            console.error("Error saving form data:", error);
        }
    };

    return (
        <ScrollView
            style={s.scrollContainer}
            keyboardShouldPersistTaps='handled'
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
            <Text style={s.heading}>Patient Questionnaire</Text>
            
            <FormGenerator questions={questions} onSubmit={handleSubmit} returnTo={returnTo} switchPage={switchPage} />

        </ScrollView>
    );

}