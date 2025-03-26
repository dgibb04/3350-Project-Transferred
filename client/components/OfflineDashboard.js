// Home page for offline users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
import s from "../style";

export default function OfflineDashboard({ switchPage }) {

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Offline Dashboard</Text>
            <Text style={s.normalText}>Welcome! {'\n'}You can log patient data here without an internet connection.{'\n'}It will sync once you reconnect.</Text>

            <TouchableOpacity onPress={() => switchPage("questionnaire")}>
                <Text style={s.normalButton}>Fill Questionnaire</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("patientform")}>
                <Text style={s.normalButton}>Register Patient</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => switchPage('eyetest')}>
                <Text style={s.normalButton}>Eye Test</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage('login')}>
                <Text style={s.normalButton}>Back to Login</Text>
            </TouchableOpacity>

        </View>
    );
}