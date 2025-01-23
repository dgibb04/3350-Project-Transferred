import { Text, View, Button } from 'react-native';
const s = require('../style');

export default function Home({switchPage}) {
    return (
        <View style={s.container}>
            <Text style={s.title}>Data Care Data Collection</Text>
            <Button title="Login" onPress={() => switchPage('Login')} />
        </View>
    );
}