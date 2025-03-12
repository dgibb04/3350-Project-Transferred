import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Platform,
} from "react-native";
import { Button, TextInput, HelperText, Checkbox } from "react-native-paper";
import { BarChart } from "react-native-chart-kit";
import s from "../style";
import { API_URL } from "../util/config";

const AVAILABLE_FIELDS = [
  "eyewithloss",
  "eyewithredness",
  "eyewithwatering",
  "eyewithitching",
  "eyewithpain",
];

const AggregatedData = () => {
  const [filters, setFilters] = useState({
    minAge: "",
    maxAge: "",
    minHeight: "",
    maxHeight: "",
    minWeight: "",
    maxWeight: "",
    gender: "",
    camp: "",
    homeLocation: "",
    startDate: null,
    endDate: null,
  });
  const [numTimeBuckets, setNumTimeBuckets] = useState(5);
  const [selectedFields, setSelectedFields] = useState([]);
  const [showGraph, setShowGraph] = useState(true);
  const [aggregatedData, setAggregatedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState(null);

  const toggleFieldSelection = (field) => {
    setSelectedFields((prev) =>
      prev.includes(field)
        ? prev.filter((f) => f !== field)
        : [...prev, field]
    );
  };

  const processChartData = (responses, timeFrames) => {
    const labels = timeFrames.map((frame) => frame.label);
    const datasets = selectedFields.map((field) => ({
      label: field,
      data: responses.map((res) => (res.aggregatedData[field]?.yes?.count || 0)),
    }));

    setChartData({ labels, datasets });
  };

  const calculateTimeFrames = (startDate, endDate, numBuckets) => {
    let frames = [];
    let start = new Date(startDate);
    let end = new Date(endDate);
    let interval = (end - start) / numBuckets;

    for (let i = 0; i < numBuckets; i++) {
      let frameStart = new Date(start.getTime() + i * interval);
      let frameEnd = new Date(start.getTime() + (i + 1) * interval);
      frames.push({
        start: frameStart.toISOString(),
        end: frameEnd.toISOString(),
        label: frameStart.toDateString(),
      });
    }
    return frames;
  };

  const fetchAggregatedData = async () => {
    setLoading(true);
    const token = await AsyncStorage.getItem("token");

    if (!token) {
      console.error("Missing authentication token!");
      setLoading(false);
      return;
    }
    let queries = [];
    let queryParams = new URLSearchParams();

    // Ensure startDate and endDate have default values
    let startDate = filters.startDate || "1980-01-01";
    let endDate = filters.endDate || "2099-12-31";

    // Only add non-empty filter parameters
    Object.keys(filters).forEach((key) => {
        if (filters[key]) queryParams.append(key, filters[key]);
    });

    queryParams.set("startDate", startDate);
    queryParams.set("endDate", endDate);

    try {
        // Fetch full dataset
        const fullResponse = await fetch(`${API_URL}/api/patient-data/aggregated?${queryParams}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        
        const fullData = await fullResponse.json();
        setAggregatedData(fullData);
    } catch (error) {
        console.error("Error fetching full time frame data:", error);
    }

    // Generate time-bucketed requests
    let timeFrames = calculateTimeFrames(startDate, endDate, Math.min(numTimeBuckets, 10));
    for (let frame of timeFrames) {
        let bucketParams = new URLSearchParams(queryParams);
        bucketParams.set("startDate", frame.start);
        bucketParams.set("endDate", frame.end);

        queries.push(
            fetch(`${API_URL}/api/patient-data/aggregated?${bucketParams}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
                .then((res) => res.json())
                .catch((err) => console.error("Fetch error:", err))
        );
    }

    try {
        const responses = await Promise.all(queries);
        processChartData(responses.filter((res) => res !== null), timeFrames);
    } catch (error) {
        console.error("Error fetching bucketed data:", error);
    }

    setLoading(false);
};


  return (
    <View style={s.fitAreaContainer}>
      <ScrollView
        style={s.scrollContainer}
        contentContainerStyle={s.makeCenter}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 15 }}>
          Filter Patients
        </Text>

        {/* AGE FILTER */}
        <TextInput
          label="Min Age"
          keyboardType="numeric"
          value={filters.minAge}
          onChangeText={(text) => setFilters({ ...filters, minAge: text })}
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Age"
          keyboardType="numeric"
          value={filters.maxAge}
          onChangeText={(text) => setFilters({ ...filters, maxAge: text })}
          style={{ marginBottom: 10 }}
        />

        {/* HEIGHT FILTER */}
        <TextInput
          label="Min Height (cm)"
          keyboardType="numeric"
          value={filters.minHeight}
          onChangeText={(text) => setFilters({ ...filters, minHeight: text })}
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Height (cm)"
          keyboardType="numeric"
          value={filters.maxHeight}
          onChangeText={(text) => setFilters({ ...filters, maxHeight: text })}
          style={{ marginBottom: 10 }}
        />

        {/* WEIGHT FILTER */}
        <TextInput
          label="Min Weight (kg)"
          keyboardType="numeric"
          value={filters.minWeight}
          onChangeText={(text) => setFilters({ ...filters, minWeight: text })}
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Weight (kg)"
          keyboardType="numeric"
          value={filters.maxWeight}
          onChangeText={(text) => setFilters({ ...filters, maxWeight: text })}
          style={{ marginBottom: 10 }}
        />

        {/* GENDER FILTER */}
        <TextInput
          label="Gender (Male/Female)"
          value={filters.gender}
          onChangeText={(text) => setFilters({ ...filters, gender: text })}
          style={{ marginBottom: 10 }}
        />

        {/* CAMP FILTER */}
        <TextInput
          label="Camp"
          value={filters.camp}
          onChangeText={(text) => setFilters({ ...filters, camp: text })}
          style={{ marginBottom: 10 }}
        />

        {/* HOME LOCATION */}
        <TextInput
          label="Home Location"
          value={filters.homeLocation}
          onChangeText={(text) =>
            setFilters({ ...filters, homeLocation: text })
          }
          style={{ marginBottom: 10 }}
        />
        {/* BUCKET SIZE SELECTION */}
        <TextInput
          label="Number of Time Buckets"
          keyboardType="numeric"
          value={numTimeBuckets.toString()}
          onChangeText={(text) => setNumTimeBuckets(Math.min(10, Math.max(1, parseInt(text) || 1)))}
          style={{ marginBottom: 10 }}
        />

        {/* FIELD SELECTION FOR CHART */}
        <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 5 }}>Select Fields for Chart:</Text>
        {AVAILABLE_FIELDS.map((field) => (
          <View key={field} style={{ flexDirection: "row", alignItems: "center" }}>
            <Checkbox status={selectedFields.includes(field) ? "checked" : "unchecked"} onPress={() => toggleFieldSelection(field)} />
            <Text>{field}</Text>
          </View>
        ))}

        {/* CHECKBOX FOR GRAPH */}
        <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}>
          <Checkbox status={showGraph ? "checked" : "unchecked"} onPress={() => setShowGraph(!showGraph)} />
          <Text>Show Graph</Text>
        </View>


        {/* DATE PICKER */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <Button
            onPress={() => setFilters({ ...filters, startDate: new Date() })}
          >
            Start Date
          </Button>
          <Button
            onPress={() => setFilters({ ...filters, endDate: new Date() })}
          >
            End Date
          </Button>
        </View>
        

        
        <Button mode="contained" onPress={fetchAggregatedData}>Apply Filters</Button>

        {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}

        {aggregatedData && aggregatedData.aggregatedData && (
          <View style={{ marginTop: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>Total Patients: {aggregatedData.totalPatients}</Text>
            {Object.keys(aggregatedData.aggregatedData).map((key) => (
              <View key={key} style={{ marginTop: 10 }}>
                <Text style={{ fontSize: 16, fontWeight: "bold" }}>{key.toUpperCase()}</Text>
                {Object.entries(aggregatedData.aggregatedData[key]).map(([option, stats]) => (
                  <Text key={option}>{option}: {stats.count} ({stats.percentage})</Text>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* CHART DISPLAY */}
        {showGraph && chartData && selectedFields.length > 0 && (
          <BarChart
            data={chartData}
            width={Dimensions.get("window").width - 20}
            height={220}
            chartConfig={{
              backgroundColor: "#3498db",
              backgroundGradientFrom: "#2980b9",
              backgroundGradientTo: "#6dd5fa",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            }}
            style={{ marginVertical: 20 }}
          />
        )}




      </ScrollView>
    </View>
  );
};

export default AggregatedData;
