// Home page for healthcare provider users
// Used to be 'Home.js', but all logged in users were sent to that - this is specific to hp users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
import s from "../style";
import { useEffect, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HealthProviderDashboard({ switchPage }) {
    const [hasOfflineErrors, setHasOfflineErrors] = useState(false);

    useEffect(() => {
        const checkOfflineErrors = async () => {
            const keys = await AsyncStorage.getAllKeys();
            for (let key of keys) {
                // Check if the key matches the registration pattern
                const isRegistrationForm = key.match(/^\d+_\d{4}-\d{2}-\d{2}_registration\.json$/);
                const isOfflineForm = key.match(/^\d+_\d{4}-\d{2}-\d{2}\.json$/);
                if (isRegistrationForm || isOfflineForm) {
                    setHasOfflineErrors(true);
                    break;
                }
            }
        };
        checkOfflineErrors();
    }, []);

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Text style={s.normalText}>Welcome Health Care Provider! {'\n'} Here you can fill forms and manage patients.</Text>

            <TouchableOpacity onPress={() => switchPage("questionnaire")}>
                <Text style={s.normalButton}>Fill Questionnaire</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("patientform")}>
                <Text style={s.normalButton}>Register Patient</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("PatientList")}>
                <Text style={s.normalButton}>Go to Patient List</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => switchPage('eyetest')}>
                <Text style={s.normalButton}>Eye Test</Text>
            </TouchableOpacity>

            {hasOfflineErrors && (
                <TouchableOpacity onPress={() => switchPage('ManageForms')}>
                    <Text style={[s.normalButton, { backgroundColor: '#ff474c' }]}>Fix Offline Form Errors</Text>
                </TouchableOpacity>
            )}

        </View>
    );
}