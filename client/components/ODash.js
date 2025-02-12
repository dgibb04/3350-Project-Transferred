// OLD

// Offline dashboard
import { Text, View, TouchableOpacity } from 'react-native';
const s = require('../style');

import RegistrationForm from './RegistrationForm';

import { useAuth } from "../contexts/AuthContext";

export default function ODash({switchPage}) {
    
    const { isAuthenticated } = useAuth();
    
    const returnTo = isAuthenticated ? 'home' : 'offlineform';
    
    
    return (
        <View style={s.container}>
            <Text style={s.title}>Patient Registration Form</Text>
            <TouchableOpacity onPress={() => switchPage(returnTo)} style={s.backButton}>
                <Text style={s.normalButton}>Back</Text>
            </TouchableOpacity>
            <RegistrationForm />
        </View>
    );
}