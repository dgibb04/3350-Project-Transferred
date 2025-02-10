// Home page for offline users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
const s = require("../style");

export default function OfflineDashboard({ switchPage }) {

    return (
        <View style={s.container}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Text>Group 50</Text>
            <Text>Offline User Access Point</Text>

            <TouchableOpacity onPress={() => switchPage('login')}>
                <Text style={s.normalButton}>Back to Login</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("questionnaire")}>
                <Text style={s.normalButton}>Fill Questionnaire</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("patientform")}>
                <Text style={s.normalButton}>Register Patient</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => switchPage("offlineform")}>
                <Text style={s.normalButton}>Offline Form</Text>
            </TouchableOpacity>

        </View>
    );
}