import "@expo/metro-runtime";
import { useState, useEffect } from "react";
import {
    Platform,
    View,
    SafeAreaView,
    Text,
    Button,
    ScrollView,
} from "react-native";

// Component imports
import Login from "./components/Login";
import ManageForms from "./components/ManageForms";
import PatientHistory from "./components/PatientHistory";
import { useAuth, AuthProvider } from "./contexts/AuthContext";
import PatientList from "./components/PatientList";
import AdminPanel from "./components/AdminPanel";
import PatientRegistration from "./components/PatientRegistration";
import Questionnaire from "./components/Questionnaire";
import HealthProviderDashboard from "./components/HealthProviderDashboard";
import OfflineDashboard from "./components/OfflineDashboard";
import DataAnalystDashboard from "./components/DataAnalystDashboard";
import Header from "./components/Header";

import s from "./style";

function AppContent() {
    const { user, isAuthenticated } = useAuth();
    const [pageParams, setPageParams] = useState({});
    const [lastPage, setLastPage] = useState('');

    // The current page being displayed, defaults to home
    const [currentPage, setCurrentPage] = useState(() => {
        // Determine the initial page from the URL
        if (Platform.OS === "web") {
            const initialPage =
                window.location.pathname.replace("/", "").toLowerCase() || "home";
            return initialPage;
        }
        return "home";
    });

    // List of pages that wont redirect to login
    const allowedPagesOffline = [
        "login",
        "offlineform",
        "manageforms",
        "patientform",
        "questionnaire",
        "offlinedashboard",
    ];

    // Role based page access
    const roleBasedAccess = {
        Administrator: [
            "admin",
            "healthprodash",
            "dataanalystdash",
            "patientlist",
            "patienthistory",
        ],
        HealthcareWorker: ["healthprodash", "patienthistory", "patientlist"],
        DataAnalyst: ["dataanalystdash"],
    };

    // Default pages for each role (where unauthorized users get redirected)
    const defaultRedirect = {
        Administrator: "admin",
        HealthcareWorker: "healthprodash",
        DataAnalyst: "dataanalystdash",
    };

    // check authentication and redirect if needed
    useEffect(() => {
        // Redirect to login if not authenticated and trying to access protected pages
        if (!isAuthenticated && !allowedPagesOffline.includes(currentPage)) {
            setCurrentPage("login");
            if (Platform.OS === "web") {
                window.history.pushState({}, "", "/login");
            }
        } else if (isAuthenticated && user?.role) {
            // Redirect to the default page if user tries to access a restricted page
            if (
                !roleBasedAccess[user.role]?.includes(currentPage) &&
                !allowedPagesOffline.includes(currentPage)
            ) {
                setCurrentPage(defaultRedirect[user.role]);
                if (Platform.OS === "web") {
                    window.history.pushState({}, "", `/${defaultRedirect[user.role]}`);
                }
            }
        }
    }, [isAuthenticated, currentPage, user?.role]);

    // Listen to browser navigation events on web
    useEffect(() => {
        if (Platform.OS === "web") {
            const handlePopState = () => {
                const page =
                    window.location.pathname.replace("/", "").toLowerCase() || "home";
                setCurrentPage(page);
            };

            window.addEventListener("popstate", handlePopState);

            return () => {
                window.removeEventListener("popstate", handlePopState);
            };
        }
    }, []);

    // Function to switch the page to the one provided, while enforcing role-based access
    const switchPage = (page, params = {}) => {
        const lowerCasePage = page.toLowerCase();
        setPageParams(params); // Store params globally
        setLastPage(currentPage);
        // Check if the page exists in the mapping
        if (lowerCasePage in pages) {
            setCurrentPage(lowerCasePage);

            // Update the browser URL on the web
            if (Platform.OS === "web") {
                window.history.pushState({}, "", `/${lowerCasePage}`);
            }
        } else {
            // Fallback to login if the page doesn't exist (?)
            setCurrentPage("login");

            if (Platform.OS === "web") {
                window.history.pushState({}, "", "/login");
            }
        }
    };

    // Map the pages to the component to display
    const pages = {
        login: <Login switchPage={switchPage} />,

        // User type based home pages - lead to specific use cases for each
        healthprodash: <HealthProviderDashboard switchPage={switchPage} />,
        dataanalystdash: <DataAnalystDashboard switchPage={switchPage} />,
        offlinedashboard: <OfflineDashboard switchPage={switchPage} />,
        admin: <AdminPanel switchPage={switchPage} />,

        // Forms
        patientform: <PatientRegistration switchPage={switchPage} />,
        questionnaire: <Questionnaire switchPage={switchPage} />,

        manageforms: <ManageForms switchPage={switchPage} lastPage={lastPage} />,
        patientlist: <PatientList switchPage={switchPage} />,
        patienthistory: <PatientHistory switchPage={switchPage} pageParams={pageParams} />,
    };

    // Fall back html if no component for the requested page is found
    let fallback = (
        <View>
            <Text>404 - Page Not Found</Text>
            <Button title="Home" onClick={() => switchPage("home")}>
                Go to Home
            </Button>
        </View>
    );

    // Stores the page to render or the fallback if the page dne
    let render = pages[currentPage] ? pages[currentPage] : fallback;

    // Renders the highest level parent component based on the platform
    if (Platform.OS === "web" || Platform.OS === "android") {
        // Returns a view with a safe area for web
        return (
            <View style={s.container}>
                <Header />
                {render}
            </View>
        );
    } else {
        // Returns a view with safe area for ios
        return (
            <SafeAreaView style={s.container}>
                <ScrollView
                    style={s.mobileScrollView}
                    contentContainerStyle={s.makeCenter}
                    keyboardShouldPersistTaps='handled'
                    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                >
                    <Header />
                    {render}
                </ScrollView>

            </SafeAreaView>
        );
    }
}

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}


/*
    <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <AppContent />
      </ScrollView>
      
      const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
});
    
    
*/