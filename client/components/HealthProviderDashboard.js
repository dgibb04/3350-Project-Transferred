// Home page for healthcare provider users
// Used to be 'Home.js', but all logged in users were sent to that - this is specific to hp users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
import s from "../style";

export default function HealthProviderDashboard({ switchPage }) {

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

        </View>
    );
}