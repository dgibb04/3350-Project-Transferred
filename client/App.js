import "@expo/metro-runtime";
import { useState, useEffect } from "react";
import { Platform } from "react-native";

// Component imports
import Home from "./components/Home";
import Login from "./components/Login";
import ODash from "./components/ODash";
import { useAuth, AuthProvider } from "./contexts/AuthContext";

function AppContent() {
  const { isAuthenticated } = useAuth();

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

  // check authentication and redirect if needed
  useEffect(() => {
    // Redirect to login if not authenticated and trying to access protected pages
    if (!isAuthenticated && currentPage !== "login") {
      setCurrentPage("login");
      if (Platform.OS === "web") {
        window.history.pushState({}, "", "/login");
      }
    }
  }, [isAuthenticated, currentPage]);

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

  // Function to switch the page to the one provided
  const switchPage = (page) => {
    const lowerCasePage = page.toLowerCase();

    // Check if the page exists in the mapping
    if (lowerCasePage in pages) {
      setCurrentPage(lowerCasePage);

      // Update the browser URL on the web
      if (Platform.OS === "web") {
        window.history.pushState({}, "", `/${lowerCasePage}`);
      }
    } else {
      // Fallback to Home if the page doesn't exist
      setCurrentPage("home");

      if (Platform.OS === "web") {
        window.history.pushState({}, "", "/home");
      }
    }
  };

  // Map the pages to the component to display
  const pages = {
    home: isAuthenticated ? <Home switchPage={switchPage} /> : null,
    login: <Login switchPage={switchPage} />,
    odash: isAuthenticated ? <ODash switchPage={switchPage} /> : null,
  };

  // Render the page or fallback
  return (
    pages[currentPage] || (
      <div>
        <h1>404 - Page Not Found</h1>
        <button onClick={() => switchPage("home")}>Go to Home</button>
      </div>
    )
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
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
