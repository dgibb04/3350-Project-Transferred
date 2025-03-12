// Home page for data analyst users
import {
    Text,
    View,
    ScrollView,
    Platform
} from "react-native";
import React, { useEffect, useState } from "react";
import { API_URL } from "../util/config";
import s from "../style";

let MapContainer, TileLayer, Circle, Tooltip = "";
if (Platform.OS === 'web') {
    import("react-leaflet").then((module) => {
        MapContainer = module.MapContainer;
        TileLayer = module.TileLayer;
        Circle = module.Circle;
        Tooltip = module.Tooltip;
    });
    import("leaflet/dist/leaflet.css");
}


import AsyncStorage from "@react-native-async-storage/async-storage";

export default function DataAnalystDashboard({ switchPage }) {
    const [token, setToken] = useState(null);
    const [campData, setCampData] = useState([]);
    const [totalPatientCount, setTotalPatientCount] = useState(0);

    useEffect(() => {
        const fetchToken = async () => {
            const storedToken = await AsyncStorage.getItem("token");
            setToken(storedToken);
        };

        fetchToken();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            if (token) {
                const data = await fetchCampData();
                setCampData(data);
                const totalPatients = data.reduce((sum, camp) => sum + camp.patientcount, 0);
                setTotalPatientCount(totalPatients);
                //fetchPatientData("");
            }
        };
        fetchData();
    }, [token]);

    const fetchCampData = async () => {
        const response = await fetch(`${API_URL}/api/health-camps`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        });
        if (response.ok) {
            const data = await response.json();
            return data;
        } else {
            throw new Error("Failed to fetch camp data");
        }
    };

    const fetchPatientData = async (query) => {
        const response = await fetch(API_URL + "/api/patient-data/aggregated" + query, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        });

        if (response.ok) {
            const data = await response.json();
        }
    };

    const handleCircleClick = () => {
        // Implement on click event for healthcamp circles
    }

    return (
        <View style={s.fitAreaContainer}>
            <Text style={s.title}>Data Analyst Dashboard</Text>
            <Text style={s.normalText}>Welcome Data Analyst!</Text>
            <ScrollView
                    style={s.scrollContainer}
                    contentContainerStyle={s.makeCenter}
                    keyboardShouldPersistTaps='handled'
                    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            >
                {Platform.OS === 'web' ? (
                    <MapContainer
                        style={{ width: '90%', height: 'auto', aspectRatio: '1 / 1', margin: 50}}
                        center={[20.5937, 78.9629]}
                        zoom={5}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />

                        {campData.map((camp) => (
                            <Circle
                                key={camp.campid}
                                center={[camp.latitude, camp.longitude]}
                                radius={(camp.patientcount / totalPatientCount) * 2000000} // Adjust the multiplier as needed
                                color="red"
                                fillColor="red"
                                opacity={0.3}
                                fillOpacity={0.2}
                                eventHandlers={{
                                    click: handleCircleClick,
                                }}
                            >
                                <Tooltip>{camp.village}</Tooltip>
                            </Circle>
                        ))}
                    </MapContainer>
                ) : (
                    <Text style={{textAlign: 'center', margin: 25}}
                    >
                        Please open this page on web to view full content
                    </Text>
                )}
            </ScrollView>
        </View>
    );
}