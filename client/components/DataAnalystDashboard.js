// Home page for data analyst users
import {
    Text,
    View,
    ScrollView,
    Platform
} from "react-native";
import s from "../style";

export default function DataAnalystDashboard({ switchPage }) {

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Data Analyst Dashboard</Text>
            <Text style={s.normalText}>Welcome Data Analyst!</Text>
            
            <ScrollView
                style={s.scrollContainer}
                contentContainerStyle={s.makeCenter}
                keyboardShouldPersistTaps='handled'
                keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            >
                <Text>Put functionality here?</Text>
            </ScrollView>
            
        </View>
    );
}