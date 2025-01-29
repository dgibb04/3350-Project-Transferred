import { Text, View, Button, TouchableOpacity, TextInput } from 'react-native';
const s = require('../style');

export default function Login({ switchPage }) {
    return (
        <View style={s.container}>
            <Text style={s.title}>Login Page</Text>
            <TextInput
                style={s.input}
                placeholder="Enter Username"
                placeholderTextColor="#888"
            />
            <TextInput
                style={s.input}
                placeholder="Enter Password"
                placeholderTextColor="#888"
                secureTextEntry
            />
            <Button title="Login" onPress={() => alert('Logged In!')} />
            <View style={s.horizontalMenu}>
                <TouchableOpacity onPress={() => switchPage('Home')} style={s.backButton}>
                    <Text style={s.backButtonText}>Back to Home</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => switchPage('OfflineForm')} style={s.backButton}>
                    <Text style={s.backButtonText}>Log Data Offline</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}