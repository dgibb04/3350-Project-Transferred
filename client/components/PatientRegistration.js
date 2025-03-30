// Patient Registration Form
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)
import React, { useState, useEffect } from "react";
import {
    Text,
    View,
} from "react-native";
import FormGenerator from "./FormGenerator";
import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../util/config"; // Adjust based on your project structure
import AsyncStorage from '@react-native-async-storage/async-storage';
import _ from 'lodash';
import { DEFAULT_X_LABELS_HEIGHT_PERCENTAGE } from "react-native-chart-kit/dist/AbstractChart";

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
        questionText: 'Height (cm):',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    weight: {
        val: '',
        initialVal: '',
        questionText: 'Weight (kg):',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    healthcamp: {
        val: '',
        initialVal: '',
        questionText: 'Health Camp Number:',
        required: true,
        type: 'picker'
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

export default function PatientRegistration({ switchPage, pageParams }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    const [token, setToken] = useState(null);
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';
    const [filledQuestions, setFilledQuestions] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [campData, setCampData] = useState([]);

    useEffect(() => {
        console.log("Camp Data: ", campData);
    }, [campData]);

    useEffect(() => {
        const fetchToken = async () => {
            const storedToken = await AsyncStorage.getItem("token");
            setToken(storedToken);
        };

        fetchToken();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            if (token) {
                const response = await fetch(`${API_URL}/api/health-camps`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                });
                if (response.ok) {
                    const data = await response.json();

                    const options = data.map(camp => ({
                        label: `${camp.campid} - ${camp.village}`,
                        value: camp.campid
                    }));

                    setCampData(options);
                } else {
                    throw new Error("Failed to fetch camp data");
                }
            }
        };
        fetchData();
    }, [token]);

    useEffect(() => {
        const loadFormData = async () => {
            const questionsCopy = _.cloneDeep(questions); // Create a deep copy of the questions object
            if (pageParams?.filename) {
                const filename = pageParams.filename;
                try {
                    const data = await AsyncStorage.getItem(filename);
                    if (data) {
                        const formData = JSON.parse(data);
                        Object.keys(questionsCopy).forEach(key => {
                            if (formData[key] !== undefined) {
                                questionsCopy[key].initialVal = formData[key];
                            }
                        });
                        setFilledQuestions(questionsCopy);
                    }
                } catch (error) {
                    console.error("Error loading form data:", error);
                }
            }
            else {
                setFilledQuestions(questionsCopy);
            }
        };

        loadFormData();
    }, [pageParams]);

    const handleSubmit = async (formData) => {
        // for each submission, clear the previous error/success messages
        setErrorMessage("");
        setSuccessMessage("")
        // Send data to server or to local storage based on login state (auth)
        if (!isAuthenticated) {
            await saveOffline(formData);
        }
        else {

            const token = await AsyncStorage.getItem("token");

            const processedData = {
                ...formData,
                healthcamp: parseInt(formData.healthcamp, 10),
                height: parseFloat(formData.height),
                weight: parseFloat(formData.weight),
            };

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

            const result = await response.text();

            if (!response.ok) {
                let errorMessage = 'Failed to register patient.';
                try {
                    const errorData = JSON.parse(result);
                    errorMessage = errorData.message || errorMessage;
                } catch (e) {
                    console.error('Error parsing error response:', e);
                }
                setErrorMessage(errorMessage);
                throw new Error(errorMessage);
            }

            if (pageParams?.filename) {
                await AsyncStorage.removeItem(pageParams.filename);
            }

            setSuccessMessage("Successfully registered patient!");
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
            setSuccessMessage(`Form data saved as ${fileName}`)
        } catch (error) {
            console.error("Error saving form data:", error);
        }
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Patient Registration Form</Text>
            {errorMessage && <Text style={s.requiredText}>{errorMessage}</Text>}
            {successMessage && <Text>{successMessage}</Text>}
            {filledQuestions && (
                <FormGenerator questions={filledQuestions} onSubmit={handleSubmit} returnTo={returnTo} switchPage={switchPage} campData={campData} />
            )}
        </View>
    );
}