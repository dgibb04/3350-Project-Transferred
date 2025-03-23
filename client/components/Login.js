import {
    Text,
    View,
    TouchableOpacity,
    TextInput,
} from "react-native";
import s from "../style";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState } from "react";
import { API_URL } from "../util/config";
import { jwtDecode } from "jwt-decode";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Login({ switchPage }) {
    const { handleLogin, handleLogout } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    let uploadErrors = 0;

    // logout current user
    useEffect(() => {
        handleLogout();
    }, []);

    const handleSubmit = async () => {
        setError("");
        try {
            const response = await fetch(API_URL + "/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            // login success
            if (response.ok) {
                await handleLogin(data.token);

                const decodedUser = jwtDecode(data.token);

                // navigate to page based on role
                switch (decodedUser.role) {
                    case "Administrator":
                        switchPage("admin");
                        break;
                    case "HealthcareWorker":
                        setError("Uploading offline forms...");
                        await uploadOfflineForms(data.token);
                        if (uploadErrors != 0) {
                            alert(`Error uploading ${uploadErrors} form(s). Please check fields for invalid data.`);
                            uploadErrors = 0;
                        }
                        switchPage("healthprodash");
                        break;
                    case "DataAnalyst":
                        switchPage("dataanalystdash");
                        break;
                    default:
                        setError("Unauthorized role. Contact your administrator.");
                        break;
                }
            } else {
                //login fail
                setError(data.message || "Login failed. Please try again.");
            }
        } catch (err) {
            console.log(err);
            setError("An error occurred. Please try again.");
        }
    };

    const uploadOfflineForms = async (token) => {

        const keys = await AsyncStorage.getAllKeys();

        // Upload registration forms first
        for (let key of keys) {
            // Check if the key matches the registration pattern
            const isRegistrationForm = key.match(/^\d+_\d{4}-\d{2}-\d{2}_registration\.json$/);
            if (isRegistrationForm) {
                // Upload registration form to database
                let formData = await AsyncStorage.getItem(key);
                formData = JSON.parse(formData);

                const { facialRecognition, ...parsedData } = formData;

                // TODO: upload facial recognition data to new endpoint

                const processedData = {
                    ...parsedData,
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

                if (response.ok) {
                    const result = await response.json();
                    await AsyncStorage.removeItem(key); // Delete processed form
                } else {
                    uploadErrors++;
                }
            }
        }

        // After uploading registration forms, upload questionnaires
        for (let key of keys) {
            // Check if the key matches the questionnaire pattern
            const isOfflineForm = key.match(/^\d+_\d{4}-\d{2}-\d{2}\.json$/);
            if (isOfflineForm) {
                // Upload questionnaire form to database
                let formData = await AsyncStorage.getItem(key);
                formData = JSON.parse(formData);

                const processedData = {
                    ...formData,
                    contactLensesLength: parseInt(formData.healthcamp, 10),
                };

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

                if (response.ok) {
                    const result = await response.json();
                    await AsyncStorage.removeItem(key); // Delete processed form
                } else {
                    uploadErrors++;
                }
            }
        }
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Login</Text>
            <TextInput
                style={s.input}
                placeholder="Enter Username"
                placeholderTextColor="#888"
                value={username}
                onChangeText={setUsername}
            />
            <TextInput
                style={s.input}
                placeholder="Enter Password"
                placeholderTextColor="#888"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />
            <Text style={s.requiredText}>{error}</Text>
            <TouchableOpacity onPress={handleSubmit}>
                <Text style={s.normalButton}>Login</Text>
            </TouchableOpacity>

            <Text style={s.normalText}>No internet?</Text>
            <TouchableOpacity onPress={() => switchPage("offlinedashboard")}>
                <Text style={s.normalButton}>Use Application Offline</Text>
            </TouchableOpacity>
        </View>
    );
}