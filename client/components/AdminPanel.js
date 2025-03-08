import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { API_URL } from "../util/config"; // Adjust based on your project structure
import Dropdown from "./Dropdown";
import { useAuth } from "../contexts/AuthContext";
import s from "../style";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminPanel() {
  const { user, handleLogout } = useAuth();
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
    <View style={styles.container}>
      <Text style={styles.title}>Admin Panel</Text>

      <TouchableOpacity onPress={handleLogout}>
        <Text style={s.normalButton}>Logout</Text>
      </TouchableOpacity>

      {/* New User Form */}
      <Text style={styles.sectionTitle}>Create New User</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={styles.input}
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
      <Button title="Create User" onPress={handleCreateUser} />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* User Filters */}
      <Text style={styles.sectionTitle}>Filter Users</Text>
      <TextInput
        style={styles.input}
        placeholder="Filter by Username"
        value={filterUsername}
        onChangeText={setFilterUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Filter by Email"
        value={filterEmail}
        onChangeText={setFilterEmail}
      />
      <Dropdown
        options={["All", "Administrator", "Healthcare Worker", "Data Analyst"]}
        selected={filterRole}
        onValueChange={setFilterRole}
      />

      {/* Users List */}
      <Text style={styles.sectionTitle}>Registered Users</Text>
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.userRow}>
            <View style={styles.userInfo}>
              <Text style={styles.userText}>{item.username}</Text>
              <Text style={styles.userText}>{item.email}</Text>
              <Text style={styles.userText}>{item.role}</Text>
            </View>
            {user?.username !== item.username && user?.email !== item.email && (
              <TouchableOpacity
                onPress={() => handleDeleteUser(item)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        nestedScrollEnabled={true} // Allows FlatList to scroll inside ScrollView
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  userInfo: {
    flex: 1,
  },
  userText: {
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 5,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },
});
