// Home page for healthcare provider users
// Used to be 'Home.js', but all logged in users were sent to that - this is specific to hp users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
const s = require("../style");

export default function HealthProviderDashboard({ switchPage }) {

    const { handleLogout } = useAuth();

    return (
        <View style={s.container}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Text>Group 50</Text>
            <Text>Health Care Provider / Clinical User Access Point</Text>

            <TouchableOpacity onPress={handleLogout}>
                <Text style={s.normalButton}>Logout</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("questionnaire")}>
                <Text style={s.normalButton}>Fill Questionnaire</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("patientform")}>
                <Text style={s.normalButton}>Register Patient</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("PatientList")}>
                <Text style={s.normalButton}>Go to Patient List</Text>
            </TouchableOpacity>

        </View>
    );
}