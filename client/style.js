// GLOBAL STYLES - docs for StyleSheet in readme
import { StyleSheet } from "react-native";

// update
let stylesheet = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        flexDirection: 'column',
    },
    safeAreaContainer: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 50,
        flexDirection: 'column',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    input: {
        width: '100%',
        maxWidth: 250,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    backButton: {
        marginTop: 15,
        padding: 10,
    },
    backButtonText: {
        color: '#007bff',
        fontSize: 16,
    },
    horizontalMenu: {
        display: 'flex',
        justifyContent: 'space-around',
        flexDirection: 'row',
        width: '100%',
    },
    normalButton: {
        padding: 16,
        backgroundColor: "#1895c7",
        borderRadius: 8,
        alignItems: "center",
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: "bold",
        margin: 5,
    },
    clearButton: {
        padding: 16,
        backgroundColor: "#ff4444",
        borderRadius: 8,
        alignItems: "center",
        marginTop: 20,
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold",
    },
    scrollContainer: {
        flex: 1,
        padding: 16,
        backgroundColor: "#f9f9f9",
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
    },
    requiredText: {
        color: 'red',
    }
});


export default stylesheet;

// Example of how to use these:
/*
    In component:

    const s = require('./style');    

    ...then:

    <View style={s.container}></View>
*/