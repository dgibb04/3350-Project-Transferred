// Dont touch this file unless you're adding other pages
import '@expo/metro-runtime';

// Component imports
import Home from './components/Home';
import Login from './components/Login';
import { useState } from 'react';


export default function App() {

    const [currentPage, setCurrentPage] = useState('Home');
    const switchPage = (page) => setCurrentPage(page);

    return (
        <>
            {currentPage === 'Home' && <Home switchPage={switchPage} />}
            {currentPage === 'Login' && <Login switchPage={switchPage} />}
        </>
    );
}

// Example of component specific styles - use them with:     <View style={styles.container}></View>
// Make sure 'import { StyleSheet } from "react-native";' is included at the top
/*
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
*/

// Example of global styles is in components/Home.js