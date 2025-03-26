// Questionnaire
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)

import React, { useState, useEffect, use } from 'react';
import {
    Text,
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import FormGenerator from "./FormGenerator";

import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import AsyncStorage from '@react-native-async-storage/async-storage';
import _ from 'lodash';
import { launchCamera } from 'react-native-image-picker';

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
    eyetestscore: {
        val: '',
        initialVal: '',
        questionText: 'Eye Test Score (1-10):',
        required: false,
        type: 'int'
    },
}


export default function Questionnaire({ switchPage, pageParams }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';
    const [filledQuestions, setFilledQuestions] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [imageUri, setImageUri] = useState(null);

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
        // Send data to server or to local storage based on login state (auth)
        if (!isAuthenticated) {
            await saveOffline(formData);
        }
        else {
            const token = await AsyncStorage.getItem("token");

            const processedData = {
                ...formData,
                contactLensesLength: formData.contactLensesLength ? parseInt(formData.contactLensesLength, 10) : null,
            };
            
            // I will not be bothered to add the score to the database, so I'll just not send it
            delete processedData.eyetestscore;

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

            const result = await response.text();

            if (!response.ok) {
                let errorMessage = 'Failed to submit questionnaire.';
                try {
                    const errorData = JSON.parse(result);
                    errorMessage = errorData.message || errorMessage;
                } catch (e) {
                    console.error('Error parsing error response:', e);
                }
                setErrorMessage(errorMessage);
                throw new Error(errorMessage);
            }
            console.log('Data submitted!');
            console.log(formData);
            if (pageParams?.filename) {
                await AsyncStorage.removeItem(pageParams.filename);
            }
        }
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

    const handleTakePicture = () => {
        const options = {
            mediaType: 'photo',
            cameraType: 'back',
            quality: 1,
            maxWidth: 300,
            maxHeight: 300,
        };

        launchCamera(options, (response) => {
            if (!response.didCancel && !response.errorCode) {
                // Get the URI of the image captured
                setImageUri(response.assets[0].uri);

                // TODO: upload the image to backend for verification and prefill form based on facial recognition data

            }
        });
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Patient Questionnaire</Text>
            {errorMessage && <Text style={s.requiredText}>{errorMessage}</Text>}
            {filledQuestions && (
                <FormGenerator questions={filledQuestions} onSubmit={handleSubmit} returnTo={returnTo} switchPage={switchPage} />
            )}

            {isAuthenticated && (
                <TouchableOpacity onPress={handleTakePicture}>
                    <Text style={s.normalButton}>Prefill Form With Facial Recognition</Text>
                </TouchableOpacity>
            )}
            
        </View>
    );
}