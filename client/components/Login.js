import {
  Platform,
  Text,
  View,
  Button,
  TouchableOpacity,
  TextInput,
} from "react-native";
const s = require("../style");
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState } from "react";
import { API_URL } from "../util/config";
import { jwtDecode } from "jwt-decode";

export default function Login({ switchPage }) {
  const { handleLogin, handleLogout } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // logout current user
  useEffect(() => {
    handleLogout();
  }, []);

  const handleSubmit = async () => {
    setError("");
    try {
      const response = await fetch(API_URL + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      // login success
      if (response.ok) {
        await handleLogin(data.token);

        const decodedUser = jwtDecode(data.token);

        // navigate to page based on role
        switch (decodedUser.role) {
          case "Administrator":
            switchPage("admin");
            break;
          case "HealthcareWorker":
            switchPage("healthprodash");
            break;
          case "DataAnalyst":
            switchPage("dataanalystdash");
            break;
          default:
            setError("Unauthorized role. Contact your administrator.");
            break;
        }
      } else {
        //login fail
        setError(data.message || "Login failed. Please try again.");
      }
    } catch (err) {
      console.log(err);
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Login Page</Text>
      <TextInput
        style={s.input}
        placeholder="Enter Username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={s.input}
        placeholder="Enter Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity onPress={handleSubmit}>
        <Text style={s.normalButton}>Login</Text>
      </TouchableOpacity>
      <Text>{error}</Text>
      <TouchableOpacity onPress={() => switchPage("offlinedashboard")}>
        <Text style={s.normalButton}>Use Application Offline</Text>
      </TouchableOpacity>
    </View>
  );
}
