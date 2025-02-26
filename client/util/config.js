import { Platform } from "react-native";

import config from "../config";

/*
export const API_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:5000" // Android Emulator
    : "http://localhost:5001"; // iOS & Web
*/
let url;

let link = 'https://backend-service-959601054753.us-central1.run.app/';

// Update to your computers local ip that's hosting the node server (dev)
if (Platform.OS === 'ios') {
    url = process.env.API_URL || link;
} else if (Platform.OS === 'android') {
    url = process.env.API_URL || link;
} else {
    url = process.env.API_URL || link;
}

export const API_URL = url;
