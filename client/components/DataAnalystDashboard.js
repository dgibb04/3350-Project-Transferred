// Home page for data analyst users
import {
  Text,
  View,
  ScrollView,
  Platform,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import { API_URL } from "../util/config";
import s from "../style";
import { Picker } from '@react-native-picker/picker';

let MapContainer,
  TileLayer,
  Circle,
  Tooltip = "";
if (Platform.OS === "web") {
  import("react-leaflet").then((module) => {
    MapContainer = module.MapContainer;
    TileLayer = module.TileLayer;
    Circle = module.Circle;
    Tooltip = module.Tooltip;
  });
  import("leaflet/dist/leaflet.css");
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import { gridLayer } from "leaflet";

export default function DataAnalystDashboard({ switchPage }) {
  const [token, setToken] = useState(null);
  const [campData, setCampData] = useState([]);
  const [selectedCamp, setSelectedCamp] = useState("");
  const [aggregatedData, setAggregatedData] = useState(null);

  const calculateRadius = (patientCount, minPatientCount, maxPatientCount) => {
    const minRadius = 15000;
    const maxRadius = 60000;
    if (maxPatientCount === minPatientCount) {
      return maxRadius;
    }
    return (
      ((patientCount - minPatientCount) / (maxPatientCount - minPatientCount)) *
      (maxRadius - minRadius) +
      minRadius
    );
  };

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
        const response = await fetch(`${API_URL}/api/health-camps`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setCampData(data);
          const totalPatients = data.reduce(
            (sum, camp) => sum + camp.patientcount,
            0
          );
        } else {
          throw new Error("Failed to fetch camp data");
        }
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    if (selectedCamp) {
      fetchPatientData(`?camp=${selectedCamp}`);
    }
  }, [selectedCamp]);

  const fetchPatientData = async (query) => {
    const response = await fetch(
      API_URL + "/api/patient-data/aggregated" + query,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      setAggregatedData(data.aggregatedData);
    } else {
      const village = campData.find(camp => camp.campid === selectedCamp)?.village || "selected camp";
      setAggregatedData({ message: `No patient information for ${village}` });
    }
  };

  const handleCircleClick = (campId) => {
    setSelectedCamp(campId);
  };

  const issueLabels = {
    lossofvision: "Vision Loss",
    eyewithloss: "Eye with Vision Loss",
    lossofvisiononset: "Vision Loss Onset",
    lossofvisionduration: "Vision Loss Duration (Years)",
    lossofvisionpain: "Vision Loss With Pain",
    redness: "Eye Redness",
    eyewithredness: "Eye with Redness",
    rednessonset: "Redness Onset",
    rednesspain: "Redness With Pain",
    rednessduration: "Redness Duration (Weeks)",
    watering: "Eyes Watering",
    eyewithwatering: "Eye with Watering",
    wateringonset: "Watering Onset",
    wateringpain: "Watering With Pain",
    wateringduration: "Watering Duration (Weeks)",
    wateringdischarge: "Watering Discharge Type",
    itching: "Eye Itching",
    eyewithitching: "Eye with Itching",
    itchingduration: "Itching Duration (Weeks)",
    pain: "Eye Pain",
    eyewithpain: "Eye with Pain",
    painonset: "Pain Onset",
    painduration: "Pain Duration (Weeks)",
    hypertension: "Hypertension",
    diabetesmellitus: "Diabetes Mellitus",
    heartdisease: "Heart Disease",
    dropallergy: "Eye Drop Allergy",
    tabletallergy: "Tablet Allergy",
    seasonalallergy: "Seasonal Allergy",
    contactlenses: "Contact Lenses",
    contactlensesduration: "Contact Lenses Duration",
    contactlensesfrequency: "Contact Lenses Frequency",
    cataractorinjury: "Recent Cataract or Eye Injury Surgery",
    retinallasers: "Recent Retinal Laser Surgery",
  };

  const renderAggregatedData = () => {
    if (!aggregatedData) return null;

    if (aggregatedData.message) {
      return (
        <View style={{ margin: 20 }}>
          <Text style={s.title}>Aggregated Data</Text>
          <Text style={s.normalText}>{aggregatedData.message}</Text>
        </View>
      );
    }

    // Group of issues
    const groupedIssues = [
      ["lossofvision", "eyewithloss", "lossofvisiononset", "lossofvisionduration", "lossofvisionpain"],
      ["redness", "eyewithredness", "rednessonset", "rednesspain", "rednessduration"],
      ["watering", "eyewithwatering", "wateringonset", "wateringpain", "wateringduration", "wateringdischarge"],
      ["itching", "eyewithitching", "itchingduration"],
      ["pain", "eyewithpain", "painonset", "painduration"],
      ["contactlenses", "contactlensesduration", "contactlensesfrequency"],
      ["hypertension"],
      ["diabetesmellitus"],
      ["heartdisease"],
      ["dropallergy"],
      ["tabletallergy"],
      ["seasonalallergy"],
      ["cataractorinjury"],
      ["retinallasers"]
    ];

    // Mapping issues
    const issues = Object.entries(aggregatedData)
      .map(([key, value]) => {
        const yesCount = value.yes ? value.yes.count : 0;
        const noCount = value.no ? value.no.count : 0;
        const percentage = value.yes ? value.yes.percentage : "0.00%";
        const customFields = Object.entries(value).reduce((acc, [fieldKey, fieldValue]) => {
          if (fieldKey !== 'yes' && fieldKey !== 'no') {
            acc[fieldKey] = fieldValue.count || 0;
          }
          return acc;
        }, {});
        return { key, yesCount, noCount, percentage, customFields };
      })
      .filter(issue => issue.yesCount > 0 || Object.keys(issue.customFields).length > 0);

    // Mapping grouped issues
    const groupedIssuesMap = groupedIssues.map(group => {
      const groupIssues = issues.filter(issue => group.includes(issue.key));
      if (groupIssues.length > 0) {
        return { groupName: group[0], issues: groupIssues };
      }
      return null;
    }).filter(group => group !== null);

    return (
      <View style={{ margin: 20 }}>
        <Text style={s.title}>Aggregated Data</Text>
        {groupedIssuesMap.map(group => (
          <View key={group.groupName} style={s.groupBox}>
            {/* Group Title (for the entire set of issues) */}
            <Text style={s.groupTitle}>
              {issueLabels[group.groupName] || group.groupName}
            </Text>

            {group.issues.map(issue => (
              <View key={issue.key} style={s.issueBox}>
                {(issue.yesCount > 0 || Object.keys(issue.customFields).length > 0) && (
                  <Text style={s.normalText}>
                    <Text style={{ fontWeight: 'bold' }}>
                      {issueLabels[issue.key] || issue.key}
                    </Text>
                    {issue.yesCount > 0 && `: ${issue.percentage} (${issue.yesCount} yes)`}
                  </Text>
                )}
                {/* Custom Fields for each issue */}
                {Object.entries(issue.customFields).map(([fieldKey, fieldValue]) => (
                  fieldValue > 0 && (
                    <Text key={fieldKey} style={s.normalText}>
                      {issueLabels[fieldKey] || fieldKey}: {fieldValue}
                    </Text>
                  )
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };



  return (
    <View style={s.fitAreaContainer}>
      <Text style={s.title}>Data Analyst Dashboard</Text>
      <Text style={s.normalText}>Welcome Data Analyst!</Text>
      <TouchableOpacity onPress={() => switchPage("aggregateddata")}>
        <Text style={s.normalButton}>
          View Aggregated Patient Data
        </Text>
      </TouchableOpacity>

      <ScrollView
        style={s.scrollContainer}
        contentContainerStyle={s.makeCenter}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <Picker
          selectedValue={selectedCamp}
          onValueChange={(itemValue) => setSelectedCamp(itemValue)}
          style={s.picker}
        >
          <Picker.Item label="Select a camp" value="" enabled={false} />
          {campData
            .sort((a, b) => a.village.localeCompare(b.village))
            .map((camp) => (
              <Picker.Item key={camp.campid} label={camp.village} value={camp.campid} />
            ))
          }
        </Picker>
        {Platform.OS === "web" ? (
          <MapContainer
            style={{
              width: "60%",
              height: "auto",
              aspectRatio: "1 / 1",
              margin: 20,
            }}
            center={[20.5937, 78.9629]}
            zoom={5}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {campData.map((camp) => {
              const minPatientCount = Math.min(...campData.map(c => c.patientcount));
              const maxPatientCount = Math.max(...campData.map(c => c.patientcount));
              const radius = calculateRadius(camp.patientcount, minPatientCount, maxPatientCount);
              return (
                <Circle
                  key={camp.campid}
                  center={[camp.latitude, camp.longitude]}
                  radius={radius}
                  color="red"
                  fillColor="red"
                  opacity={0.3}
                  fillOpacity={0.2}
                  eventHandlers={{
                    click: () => handleCircleClick(camp.campid),
                  }}
                >
                  <Tooltip>{camp.village}</Tooltip>
                </Circle>
              );
            })}
          </MapContainer>
        ) : (
          <Text style={{ textAlign: "center", margin: 25 }}>
            Please open this page on web to view full content
          </Text>
        )}
        {renderAggregatedData()}
      </ScrollView>
    </View>
  );
}
