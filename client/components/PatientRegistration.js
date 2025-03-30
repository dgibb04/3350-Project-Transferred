// Patient Registration Form
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)
import React, { useState, useEffect } from "react";
import {
    Text,
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import FormGenerator from "./FormGenerator";
import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import { API_URL } from "../util/config"; // Adjust based on your project structure
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from "./Header";
import _ from 'lodash';
import { launchCamera } from 'react-native-image-picker';
import { loadTF } from '../tf/tensorflowSetup';
import { loadModels, getFaceEmbeddingFromBase64 } from "../util/faceRecognition";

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

export default function PatientRegistration({ switchPage, pageParams }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';
    const [filledQuestions, setFilledQuestions] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [imageUri, setImageUri] = useState(null);
    const [imageB64, setImageB64] = useState(null);
    const [isImageVisible, setIsImageVisible] = useState(false);

    useEffect(() => {
        const setupTFAndModels = async () => {
            try {
                await loadTF();
                console.log('Tensorflow ready!')
                await loadModels();
                console.log('Face models loaded!');
            } catch (error) {
                console.error('Initialization failed...: ', error);
            }
        };
        setupTFAndModels();
    }, []);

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
            // TODO: send facial recognition data to server

            const token = await AsyncStorage.getItem("token");

            console.log("ImageB64: ", imageB64);

            console.log("Getting embedding...")
            const faceEmbedding = await getFaceEmbeddingFromBase64(imageB64);
            console.log("Embedding retrieved...")

            console.log("Embeddings: ", faceEmbedding);

            const processedData = {
                ...formData,
                healthcamp: parseInt(formData.healthcamp, 10),
                height: parseFloat(formData.height),
                weight: parseFloat(formData.weight),
                embedding: faceEmbedding
            };




            console.log("Sending Request With Body:", JSON.stringify(processedData, null, 2));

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

            console.log("Successfully registered patient: ", result);
        }
        console.log('Data submitted!');
    }

    const saveOffline = async (formData) => {
        try {
            let date = new Date();
            date = date.toISOString().split('T')[0];
            const fileName = `${formData.healthCardNo}_${date}_registration.json`;

            // If there is an image, add it to the form data
            if (imageB64) {
                formData.facialRecognition = imageB64; // Save the base64 string of the image
            }
            await AsyncStorage.setItem(fileName, JSON.stringify(formData));
            console.log(`Form data saved as ${fileName}`);
        } catch (error) {
            console.error("Error saving form data:", error);
        }
    };

    const requestCameraPermission = async () => {
        // TODO: make this work on ios and android
    };

     // Function to launch the camera
    const handleTakePicture = () => {
        requestCameraPermission();
        const options = {
            mediaType: 'photo',
            cameraType: 'back',
            quality: 1,
            maxWidth: 300,
            maxHeight: 300,
            includeBase64: true,
        };

        launchCamera(options, (response) => {
            if (!response.didCancel && !response.errorCode) {
                // Get the URI of the image captured
                const asset = response.assets[0];
                setImageUri(asset.uri);

                // split uri string to get base 64
                const base64Image = asset.uri.split(",")[1];
                setImageB64(base64Image);
            }
        });
    };

    const toggleImageVisibility = () => {
        setIsImageVisible(!isImageVisible);
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Patient Registration Form</Text>
            {errorMessage && <Text style={s.requiredText}>{errorMessage}</Text>}
            {filledQuestions && (
                <FormGenerator questions={filledQuestions} onSubmit={handleSubmit} returnTo={returnTo} switchPage={switchPage} />
            )}

            <TouchableOpacity onPress={handleTakePicture}>
                <Text style={s.normalButton}>Register Facial Recognition</Text>
            </TouchableOpacity>
            
            {imageUri && (
                <TouchableOpacity onPress={toggleImageVisibility}>
                    <Text style={s.normalText}>
                        {isImageVisible ? 'Hide Captured Picture' : 'Show Captured Picture'}
                    </Text>
                </TouchableOpacity>
            )}
            
            {isImageVisible && imageUri && (
                <View style={{ marginTop: 20 }}>
                    <Image
                        source={{ uri: imageUri }}
                        style={{ width: 200, height: 200, borderRadius: 10 }}
                    />
                </View>
            )}
        </View>
    );
}