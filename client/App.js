import '@expo/metro-runtime';
import { useState, useEffect } from 'react';
import { Platform, View, SafeAreaView } from 'react-native';

// Component imports
import Home from './components/Home';
import Login from './components/Login';
import ODash from './components/ODash';

const s = require('./style');

export default function App() {

    // The current page being displayed, defaults to home
    const [currentPage, setCurrentPage] = useState(() => {
        // Determine the initial page from the URL
        if (Platform.OS === 'web') {
            const initialPage = window.location.pathname.replace('/', '').toLowerCase() || 'home';
            return initialPage;
        }
        return 'home';
    });

    // Listen to browser navigation events on web
    useEffect(() => {
        if (Platform.OS === 'web') {
            const handlePopState = () => {
                const page = window.location.pathname.replace('/', '').toLowerCase() || 'home';
                setCurrentPage(page);
            };

            window.addEventListener('popstate', handlePopState);

            return () => {
                window.removeEventListener('popstate', handlePopState);
            };
        }
    }, []);

    // Function to switch the page to the one provided
    const switchPage = (page) => {
        const lowerCasePage = page.toLowerCase();

        // Check if the page exists in the mapping
        if (lowerCasePage in pages) {
            setCurrentPage(lowerCasePage);

            // Update the browser URL on the web
            if (Platform.OS === 'web') {
                window.history.pushState({}, '', `/${lowerCasePage}`);
            }
        } else {
            // Fallback to Home if the page doesn't exist
            setCurrentPage('home');

            if (Platform.OS === 'web') {
                window.history.pushState({}, '', '/home');
            }
        }
    };

    // Map the pages to the component to display
    const pages = {
        home: <Home switchPage={switchPage} />,
        login: <Login switchPage={switchPage} />,
        odash: <ODash switchPage={switchPage} />,
    };

    // Render the page or fallback
    
    if (pages[currentPage]) {
        if (Platform.OS === 'web') { return (
            <View style={s.safeAreaContainer}>
                {pages[currentPage]}
            </View>
        ) } else return ( 
            <SafeAreaView style={s.container}>
                {pages[currentPage]}
            </SafeAreaView>
            
        )
    } else return (
        <div>
            <h1>404 - Page Not Found</h1>
            <button onClick={() => switchPage('home')}>Go to Home</button>
        </div>
    )
    
    /*
    return pages[currentPage] || (
        <div>
            <h1>404 - Page Not Found</h1>
            <button onClick={() => switchPage('home')}>Go to Home</button>
        </div>
    );
    */
   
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