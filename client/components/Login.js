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
import { useState } from "react";
import { API_URL } from "../util/config";

export default function Login({ switchPage }) {
  const { handleLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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
        switchPage("healthprodash");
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
      <TouchableOpacity onPress={() => switchPage('offlinedashboard')}>
        <Text style={s.normalButton}>Use Application Offline</Text>
      </TouchableOpacity>
    </View>
  );
}