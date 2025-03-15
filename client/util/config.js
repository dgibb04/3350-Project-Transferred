import { Platform } from "react-native";
import { API_URL as apiUrl } from "@env";

console.log("Imported API URL from env: ", apiUrl)
/*
export const API_URL =
  Platform.OS === "android"
    ? "http://10.0.2.2:5000" // Android Emulator
    : "http://localhost:5001"; // iOS & Web
*/
let url;

//let link = "https://backend-service-959601054753.us-central1.run.app/";
let link = "http://localhost:8080";

// Update to your computers local ip that's hosting the node server (dev)
if (Platform.OS === "ios") {
  url = apiUrl || link;
} else if (Platform.OS === "android") {
  url =
    apiUrl == "http://localhost:5000" ? "http://10.0.2.2:5000" : apiUrl || link;
} else {
  url = apiUrl || link;
}

export const API_URL = url;
