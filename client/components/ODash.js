// Offline dashboard
import { Text, View, TouchableOpacity } from 'react-native';
const s = require('../style');

//import RegistrationForm from './RegistrationForm';

export default function ODash({switchPage}) {
    return (
        <View style={s.container}>
            <Text style={s.title}>Patient Registration Form</Text>
            <TouchableOpacity onPress={() => switchPage('Home')} style={s.backButton}>
                <Text style={s.backButtonText}>Back to Home</Text>
            </TouchableOpacity>
            {/*<RegistrationForm />*/}
        </View>
    );
}