import { Text, View, Button, TouchableOpacity, TextInput } from 'react-native';
const s = require('../style');

export default function OfflineForm({ switchPage }) {
    return (
        <View style={s.container}>
            <Text style={s.title}>Offline Data Entry Form</Text>
            <TouchableOpacity onPress={() => switchPage('Login')} style={s.backButton}>
                <Text style={s.backButtonText}>Back to Login</Text>
            </TouchableOpacity>
        </View>
    );
}