import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Platform,
} from "react-native";
import { Button, TextInput, HelperText, Dropdown } from "react-native-paper";
import { BarChart } from "react-native-chart-kit";
import s from "../style";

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

  const [aggregatedData, setAggregatedData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAggregatedData = async () => {
    setLoading(true);
    let queryParams = new URLSearchParams();

    Object.keys(filters).forEach((key) => {
      if (filters[key]) queryParams.append(key, filters[key]);
    });

    try {
      const response = await fetch(
        `${API_URL}/api/patient-data/aggregated?${queryParams.toString()}`
      );
      const data = await response.json();
      setAggregatedData(data);
    } catch (error) {
      console.error("Error fetching data:", error);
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

        <Button mode="contained" onPress={fetchAggregatedData}>
          Apply Filters
        </Button>

        {/* LOADING INDICATOR */}
        {loading && (
          <ActivityIndicator size="large" style={{ marginTop: 20 }} />
        )}

        {/* DISPLAY AGGREGATED DATA */}
        {aggregatedData && (
          <View style={{ marginTop: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              Total Patients: {aggregatedData.totalPatients}
            </Text>

            {/* YES/NO AGGREGATION */}
            {Object.keys(aggregatedData.aggregatedData).map((key) => (
              <View key={key} style={{ marginTop: 10 }}>
                <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                  {key.toUpperCase()}
                </Text>
                {Object.entries(aggregatedData.aggregatedData[key]).map(
                  ([option, stats]) => (
                    <Text key={option}>
                      {option}: {stats.count} ({stats.percentage})
                    </Text>
                  )
                )}
              </View>
            ))}

            {/* VISUALIZATION - BAR CHART */}
            <BarChart
              data={{
                labels: Object.keys(aggregatedData.aggregatedData),
                datasets: [
                  {
                    data: Object.values(aggregatedData.aggregatedData).map(
                      (field) =>
                        Object.values(field).reduce(
                          (sum, stat) => sum + stat.count,
                          0
                        )
                    ),
                  },
                ],
              }}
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
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default AggregatedData;
