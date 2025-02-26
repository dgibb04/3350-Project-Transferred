import { Platform } from "react-native";

/*
export const API_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:5000" // Android Emulator
    : "http://localhost:5001"; // iOS & Web
*/
let url;

// Update to your computers local ip that's hosting the node server (dev)
if (Platform.OS === 'ios') {
    url = process.env.EXPO_API_URL || 'http://localhost:5000';
} else if (Platform.OS === 'android') {
    url = process.env.EXPO_API_URL || 'http://localhost:5000';
} else {
    url = process.env.EXPO_API_URL || 'http://localhost:5000';
}

export const API_URL = url;
