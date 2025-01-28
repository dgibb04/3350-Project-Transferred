import React, { useEffect, createContext, useCallback, useState, useContext } from "react";
import { isTokenExpired } from "../util/isTokenExpired";

// Cant use localstorage with react native
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);

    const handleLogout = useCallback(
        async () => {
            try {
                await AsyncStorage.removeItem("token");
                setIsAuthenticated(false);
                setUser(null);
            } catch (err) {
                console.error("Error logging out:", err);
            }
        },
        []
    );

    const validateToken = useCallback(
        async () => {
            try {
                const token = await AsyncStorage.getItem("token");

                if (!token || isTokenExpired(token)) {
                    handleLogout();
                    return null;
                }
                return token;
            } catch (err) {
                console.error("Error validating token:", err);
                return null;
            }
        },
        [handleLogout]
    );

    const fetchUser = useCallback(
        async () => {
            try {
                const token = await validateToken();
                if (!token) {
                    return;
                }
                const response = await fetch("/api/auth/current", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await response.json();

                if (response.ok) {
                    setUser(data);
                    setIsAuthenticated(true);
                } else {
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (err) {
                console.error("Error fetching user:", err);
            }
        },
        [validateToken]
    );

    const handleLogin = useCallback(
        async (token) => {
            try {
                await AsyncStorage.setItem("token", token);
                await fetchUser();
            } catch (err) {
                console.error("Error logging in:", err);
            }
        },
        [fetchUser]
    );

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                user,
                handleLogin,
                handleLogout,
                validateToken,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};