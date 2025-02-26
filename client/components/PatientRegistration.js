// Patient Registration Form
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)
import {
    ScrollView,
    Text,
    Platform,
} from "react-native";
import FormGenerator from "./FormGenerator";
import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../util/config"; // Adjust based on your project structure
import AsyncStorage from '@react-native-async-storage/async-storage';

// List of questions for the patient form
const questions = {
    healthCardNo: {
        val: '',
        initialVal: '',
        questionText: 'Health Card No / Government ID:',
        required: true,
        type: 'string'
    }, // character varying(50) NOT NULL
    fullName: {
        val: '',
        initialVal: '',
        questionText: 'Full Name:',
        required: true,
        type: 'string'
    }, // character varying(255) NOT NULL
    language: {
        val: '',
        initialVal: '',
        questionText: 'Primary Language Spoken:',
        required: false,
        type: 'string'
    }, // character varying(255)
    homeLocation: {
        val: '',
        initialVal: '',
        questionText: 'Home Location:',
        required: false,
        type: 'string'
    }, // character varying(255)
    dateOfBirth: {
        val: null,
        initialVal: null,
        questionText: 'Date of Birth:',
        required: true,
        type: 'date'
    }, // date NOT NULL
    height: {
        val: '',
        initialVal: '',
        questionText: 'Height:',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    weight: {
        val: '',
        initialVal: '',
        questionText: 'Weight:',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    healthcamp: {
        val: '',
        initialVal: '',
        questionText: 'Health Camp Number:',
        required: true,
        type: 'int'
    }, // integer NOT NULL
    phoneNumber: {
        val: '',
        initialVal: '',
        questionText: 'Phone Number:',
        required: true,
        type: 'phone'
    }, // character varying(255)
    email: {
        val: '',
        initialVal: '',
        questionText: 'Email:',
        required: true,
        type: 'email'
    }, // character varying(255)
    gender: {
        val: '',
        initialVal: '',
        questionText: 'Gender:',
        required: false,
        type: 'string'
    }, // character varying(50)
    relativeContactName: {
        val: '',
        initialVal: '',
        questionText: 'Relative / Contact Person:',
        required: false,
        type: 'string'
    }, // character varying(255)
    relativeContactPhone: {
        val: '',
        initialVal: '',
        questionText: 'Contact Phone Number:',
        required: false,
        type: 'phone'
    }, // character varying(255)
}

// Selection / picker example:
/*
    pickerTest: {
        val: '',
        initialVal: '',
        questionText: 'Test',
        required: false,
        type: 'picker',
        items: ['Op1', 'Op2', 'Op3']
    }
*/

export default function PatientRegistration({ switchPage }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';

    const handleSubmit = async (formData) => {
        // Send data to server or to local storage based on login state (auth)
        if (!isAuthenticated) {
            await saveOffline(formData);
        }
        else {
            // TODO: send to server

            console.log("Form: ", formData);

            const token = await AsyncStorage.getItem("token");

            const processedData = {
                ...formData,
                healthcamp: parseInt(formData.healthcamp, 10),  
                height: parseFloat(formData.height),        
                weight: parseFloat(formData.weight),           
            };

            console.log("Sending Request With Body:", JSON.stringify(processedData));

            const response = await fetch(
                API_URL + "/api/patient-data/patients",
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

            if (!response.ok){
                throw new Error(result.message || 'Failed to register patient.');
            }

            console.log("Successfully registered patient: ", result);
        }
        console.log('Data submitted!');
    }

    const saveOffline = async (formData) => {
        try {
            let date = new Date();
            date = date.toISOString().split('T')[0];
            const fileName = `${formData.healthCardNo}_${date}_registration.json`;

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
            <Text style={s.heading}>Patient Registration Form</Text>

            <FormGenerator questions={questions} onSubmit={handleSubmit} returnTo={returnTo} switchPage={switchPage} />

        </ScrollView>
    );
}