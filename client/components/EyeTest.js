import React from "react";
import { Text, View, TouchableOpacity }
from "react-native";
import s from "../style";

// Snellennnnnnnnnn
const snellenChart = [
    "E",
    "F P",
    "T O Z",
    "L P E D",
    "P E C F D",
    "E D F C Z P",
    "F E L O P Z D",
    "D E F P O T E C",
    "L E F O D P C T",
    "F D P L T C E O Z"
];

export default function HealthProviderDashboard({ switchPage, lastPage }) {
    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Eye Test</Text>
            <Text style={s.normalText}>Scored 1-10 for # of rows correct.{'\n'}Input patient score in their questionnaire.</Text>
            <TouchableOpacity onPress={() => switchPage(lastPage ? lastPage : 'login')}>
                <Text style={s.normalButton}>Back</Text>
            </TouchableOpacity>
            
            {snellenChart.map((row, index) => (
                <TouchableOpacity key={index} style={s.rowContainer}>
                    <Text style={[s.normalText, { fontSize: 60 / (index + 1) }]}>{row}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}