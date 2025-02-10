// Home page for data analyst users
import {
    Text,
    View,
    TouchableOpacity,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
const s = require("../style");

export default function DataAnalystDashboard({ switchPage }) {

    const { handleLogout } = useAuth();

    return (
        <View style={s.container}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Text>Group 50</Text>
            <Text>Data Analyst User Access Point</Text>

            <TouchableOpacity onPress={handleLogout}>
                <Text style={s.normalButton}>Logout</Text>
            </TouchableOpacity>

            <Text>Data Analyst use cases follow.... (to be added in sprint 3)</Text>

        </View>
    );
}