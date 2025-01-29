import { Text, View, Button } from 'react-native';
const s = require('../style');

export default function Home({switchPage}) {
    return (
        <View style={s.container}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Text>Group 50</Text>
            <Button title="Login" onPress={() => switchPage('Login')} />
            <Button title="Register" onPress={() => switchPage('Register')} />
            <Button title="Use offline" onPress={() => switchPage('ODash')} />
            <Button title="Go to Patient History" onPress={() => switchPage("patientvisits")}/>
        </View>
    );
}