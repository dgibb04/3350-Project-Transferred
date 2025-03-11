import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Platform
} from "react-native";
import { API_URL } from "../util/config"; // Adjust based on your project structure
import Dropdown from "./Dropdown";
import { useAuth } from "../contexts/AuthContext";
import s from "../style";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminPanel() {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [role, setRole] = useState("User Role");
    const [filterUsername, setFilterUsername] = useState("");
    const [filterEmail, setFilterEmail] = useState("");
    const [filterRole, setFilterRole] = useState("All");
    const [token, setToken] = useState(null);

    useEffect(() => {
        const fetchToken = async () => {
            const storedToken = await AsyncStorage.getItem("token");
            setToken(storedToken);
        };

        fetchToken();
    }, []);

    // Fetch users from the API on component mount
    useEffect(() => {
        if (token) {
            fetchUsers();
        }
    }, [token]);

    const fetchUsers = async () => {
        if (!token) return;
        try {
            const response = await fetch(`${API_URL}/api/users`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();

            const allUsers = [
                ...(data.administrators || []).map((user, index) => ({
                    ...user,
                    role: "Administrator",
                    id: index,
                })),
                ...(data.dataAnalysts || []).map((user, index) => ({
                    ...user,
                    role: "Data Analyst",
                    id: (data.administrators?.length || 0) + index,
                })),
                ...(data.healthcareWorkers || []).map((user, index) => ({
                    ...user,
                    role: "Healthcare Worker",
                    id:
                        (data.administrators?.length || 0) +
                        (data.dataAnalysts?.length || 0) +
                        index,
                })),
            ];

            setUsers(allUsers);
            setFilteredUsers(allUsers);
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    // Apply filters based on username, email, and role
    useEffect(() => {
        let filtered = users;

        if (filterUsername) {
            filtered = filtered.filter((user) =>
                user.username.toLowerCase().includes(filterUsername.toLowerCase())
            );
        }

        if (filterEmail) {
            filtered = filtered.filter((user) =>
                user.email.toLowerCase().includes(filterEmail.toLowerCase())
            );
        }

        if (filterRole !== "All") {
            filtered = filtered.filter((user) => user.role === filterRole);
        }

        setFilteredUsers(filtered);
    }, [filterUsername, filterEmail, filterRole, users]);

    const getRoleEndpoint = (role) => {
        switch (role) {
            case "Administrator":
                return "admin";
            case "Healthcare Worker":
                return "health-worker";
            case "Data Analyst":
                return "data-analyst";
            default:
                return "users"; // fallback
        }
    };

    const handleCreateUser = async () => {
        setError("");

        if (!username || !email || !password || !confirmPassword) {
            setError("All fields are required.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const roleEndpoint = getRoleEndpoint(role);

        try {
            const response = await fetch(`${API_URL}/api/${roleEndpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ username, email, password }),
            });

            if (response.ok) {
                fetchUsers(); // Refresh user list
                setUsername("");
                setEmail("");
                setPassword("");
                setConfirmPassword("");
            } else {
                const data = await response.json();
                setError(data.message || "Failed to create user.");
            }
        } catch (error) {
            console.error("Error creating user:", error);
            setError("An error occurred. Please try again.");
        }
    };

    const handleDeleteUser = async (user) => {
        try {
            let endpoint;
            switch (user.role) {
                case "Administrator":
                    endpoint = `${API_URL}/api/admin/${user.username}`;
                    break;
                case "Healthcare Worker":
                    endpoint = `${API_URL}/api/health-worker/${user.username}`;
                    break;
                case "Data Analyst":
                    endpoint = `${API_URL}/api/data-analyst/${user.username}`;
                    break;
            }

            const response = await fetch(endpoint, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.ok) {
                fetchUsers(); // Refresh user list
            }
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    };

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Admin Dashboard</Text>
            <Text style={s.normalText}>
                Welcome Admin! {'\n'}
                Here you can create and view users.
            </Text>

            <ScrollView
                style={s.scrollContainer}
                contentContainerStyle={s.makeCenter}
                keyboardShouldPersistTaps='handled'
                keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            >
                <Text style={s.sectionTitle}>Create New User</Text>

                <TextInput
                    style={s.input}
                    placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                />
                <TextInput
                    style={s.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={s.input}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />
                <TextInput
                    style={s.input}
                    placeholder="Confirm Password"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />
                <Dropdown
                    options={["Administrator", "Healthcare Worker", "Data Analyst"]}
                    selected={role}
                    onValueChange={setRole}
                />
                <TouchableOpacity onPress={handleCreateUser}>
                    <Text style={s.normalButton}>Create User</Text>
                </TouchableOpacity>
                {error ? <Text style={s.requiredText}>{error}</Text> : null}

                <Text style={s.sectionTitle}>Filter Users</Text>
                <TextInput
                    style={s.input}
                    placeholder="Filter by Username"
                    value={filterUsername}
                    onChangeText={setFilterUsername}
                />
                <TextInput
                    style={s.input}
                    placeholder="Filter by Email"
                    value={filterEmail}
                    onChangeText={setFilterEmail}
                />
                <Dropdown
                    options={["All", "Administrator", "Healthcare Worker", "Data Analyst"]}
                    selected={filterRole}
                    onValueChange={setFilterRole}
                />

                <Text style={s.sectionTitle}>Registered Users</Text>
                
                {filteredUsers.map(item => {
                    return (
                        <View 
                            style={s.userRow}
                            key={item.id}
                        >
                            <View style={s.userInfo}>
                                <Text style={s.userText}>{item.username}</Text>
                                <Text style={s.userText}>{item.email}</Text>
                                <Text style={s.userText}>{item.role}</Text>
                            </View>
                            {user?.username !== item.username && user?.email !== item.email && (
                                <TouchableOpacity
                                    onPress={() => handleDeleteUser(item)}
                                    style={s.deleteButton}
                                >
                                    <Text style={s.deleteButtonText}>Delete</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                })
                    
                }
                
                
            </ScrollView>
        </View>
    );
}