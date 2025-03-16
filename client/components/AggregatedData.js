import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Button, TextInput, Checkbox, Menu } from "react-native-paper";
import { LineChart } from "react-native-chart-kit";
import s from "../style";
import { API_URL } from "../util/config";
import DropDownPicker from "react-native-dropdown-picker";
import NumericInput from "react-native-numeric-input";

const FIELD_COLORS = ["#FF5733", "#33FF57", "#3357FF", "#F4C542", "#8D33FF"];
const AVAILABLE_FIELDS = [
  "lossofvision",
  "redness",
  "watering",
  "itching",
  "pain",
];

export default function AggregatedData({ switchPage }) {
  const [filters, setFilters] = useState({
    minAge: null,
    maxAge: null,
    minHeight: null,
    maxHeight: null,
    minWeight: null,
    maxWeight: null,
    gender: "",
    camp: "",
    homeLocation: "",
    startDate: null,
    endDate: null,
  });

  const [token, setToken] = useState(null);
  const [campData, setCampData] = useState([]);
  const [selectedGender, setSelectedGender] = useState(null);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [selectedHomeLocation, setSelectedHomeLocation] = useState(null);
  const [genderOpen, setGenderOpen] = useState(false);
  const [campOpen, setCampOpen] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);
  const [numTimeBuckets, setNumTimeBuckets] = useState(5);
  const [aggregatedData, setAggregatedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [selectedFields, setSelectedFields] = useState([]);
  const [showGraph, setShowGraph] = useState(true);
  const [legendData, setLegendData] = useState([]);
  const [homeLocations, setHomeLocations] = useState([]);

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
          setCampData([
            { label: "Clear", value: "Clear" },
            ...data.map((camp) => ({
              label: `${camp.village}-${camp.campid}`,
              value: camp.campid,
            })),
          ]);
        } else {
          throw new Error("Failed to fetch camp data");
        }
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    const fetchHomeLocations = async () => {
      if (token && selectedCamp) {
        try {
          const response = await fetch(
            `${API_URL}/api/patient-data/home-location?camp=${selectedCamp}`,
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
            // Extract unique home locations from patients belonging to the selected camp
            const uniqueHomeLocations = Array.from(
              new Set(data.map(({ homelocation }) => homelocation))
            ).map((homelocation) => ({
              label: homelocation,
              value: homelocation,
              key: homelocation,
            }));
            setHomeLocations([
              { label: "Clear", value: "Clear" },
              ...uniqueHomeLocations,
            ]);
          } else {
            throw new Error("Failed to fetch home location data");
          }
        } catch (error) {
          console.error(error);
        }
      } else {
        setHomeLocations([]); // no camp selected
      }
    };
    fetchHomeLocations();
  }, [token, selectedCamp]);

  // Update selected fields directly
  const toggleFieldSelection = (field) => {
    setSelectedFields((prevFields) =>
      prevFields.includes(field)
        ? prevFields.filter((f) => f !== field)
        : [...prevFields, field]
    );
  };

  // Update showGraph directly
  const handleShowGraphToggle = () => {
    setShowGraph((prev) => !prev);
  };

  const processChartData = (responses, timeFrames) => {
    if (!responses.length || !selectedFields.length) {
      setChartData(null);
      setLegendData([]); // Clear legend if no data
      return;
    }

    const datasets = selectedFields.map((field, index) => {
      let dataPoints = responses.map((res) =>
        res?.aggregatedData?.[field]?.yes?.percentage
          ? parseFloat(
              res.aggregatedData[field].yes.percentage.replace("%", "")
            )
          : 0
      );

      return {
        label: field,
        data: dataPoints,
        color: () => FIELD_COLORS[index % FIELD_COLORS.length],
        strokeWidth: 2,
      };
    });

    setChartData({
      labels: timeFrames.map(
        (frame) => `${frame.start.split("T")[0]} → ${frame.end.split("T")[0]}`
      ),
      datasets,
    });

    setLegendData(
      selectedFields.map((field, index) => ({
        field,
        color: FIELD_COLORS[index % FIELD_COLORS.length],
      }))
    );
  };

  const calculateTimeFrames = (startDate, endDate, numBuckets) => {
    let start = new Date(startDate);
    let end = new Date(endDate);
    let interval = (end - start) / numBuckets;
    return Array.from({ length: numBuckets }, (_, i) => ({
      start: new Date(start.getTime() + i * interval).toISOString(),
      end: new Date(start.getTime() + (i + 1) * interval).toISOString(),
    }));
  };

  const fetchAggregatedData = async () => {
    setLoading(true);
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      console.error("No authentication token found.");
      setLoading(false);
      return;
    }

    let queryParams = new URLSearchParams(filters);
    let startDate = filters.startDate || "1980-01-01";
    let endDate = filters.endDate || "2099-12-31";
    queryParams.set("startDate", startDate);
    queryParams.set("endDate", endDate);

    try {
      const response = await fetch(
        `${API_URL}/api/patient-data/aggregated?${queryParams}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 200) {
        setAggregatedData(await response.json());
      } else {
        console.error(`Error: Server responded with status ${response.status}`);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }

    if (showGraph) {
      let timeFrames = calculateTimeFrames(startDate, endDate, numTimeBuckets);

      try {
        const responses = await Promise.all(
          timeFrames.map((frame) =>
            fetch(
              `${API_URL}/api/patient-data/aggregated?startDate=${frame.start}&endDate=${frame.end}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            )
              .then((res) => (res.status === 200 ? res.json() : null))
              .catch(() => null)
          )
        );

        const validResponses = responses.filter(Boolean);
        if (validResponses.length > 0) {
          processChartData(validResponses, timeFrames);
        } else {
          setChartData(null);
          console.warn("No valid chart data received.");
        }
      } catch (error) {
        console.error("Error fetching chart data:", error);
      }
    } else {
      setChartData(null);
    }

    setLoading(false);
  };

  return (
    <View style={s.fitAreaContainer}>
      <TouchableOpacity onPress={() => switchPage("dataanalystdash")}>
        <Text style={s.normalButton}>Back</Text>
      </TouchableOpacity>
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
        <NumericInput
          value={filters.minAge ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, minAge: parseFloat(text) })
          }
          minValue={0}
          step={1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />
        <NumericInput
          value={filters.maxAge ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, maxAge: parseFloat(text) })
          }
          minValue={0}
          step={1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />

        {/* HEIGHT FILTER */}
        <NumericInput
          value={filters.minHeight ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, minHeight: parseFloat(text) })
          }
          minValue={0}
          step={0.1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />
        <NumericInput
          value={filters.maxHeight ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, maxHeight: parseFloat(text) })
          }
          minValue={0}
          step={0.1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />

        {/* WEIGHT FILTER */}
        <NumericInput
          value={filters.minWeight ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, minWeight: parseFloat(text) })
          }
          minValue={0}
          step={0.1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />
        <NumericInput
          value={filters.maxWeight ?? 0}
          onChange={(text) =>
            setFilters({ ...filters, maxWeight: parseFloat(text) })
          }
          minValue={0}
          step={0.1}
          valueType="real"
          rounded
          totalWidth={150}
          totalHeight={40}
          iconSize={25}
        />

        <TextInput
          label="Home Location"
          value={filters.homeLocation}
          onChangeText={(text) =>
            setFilters({ ...filters, homeLocation: text })
          }
          style={{ marginBottom: 10 }}
        />

        {/* Gender Dropdown */}
        <DropDownPicker
          open={genderOpen}
          value={selectedGender}
          items={[
            { label: "Clear", value: "Clear" },
            { label: "Male", value: "Male" },
            { label: "Female", value: "Female" },
          ]}
          setOpen={setGenderOpen}
          setValue={setSelectedGender}
          placeholder="Select a gender"
          containerStyle={{
            width: "80%",
            marginBottom: 20,
            zIndex: 3000, // 👈 Ensures it appears above others
            elevation: 3000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "#fafafa" }}
          onChangeValue={(value) => {
            if (value === "Clear") {
              setSelectedGender(null);
              setFilters({ ...filters, camp: "" });
            } else {
              setSelectedGender(value);
              setFilters({ ...filters, camp: value });
            }
          }}
          onOpen={() => {
            setCampOpen(false);
            setHomeOpen(false);
          }}
        />

        {/* CAMP FILTER */}
        <DropDownPicker
          open={campOpen}
          value={selectedCamp}
          items={campData}
          setOpen={setCampOpen}
          setValue={setSelectedCamp}
          setItems={setCampData}
          searchable={true}
          placeholder="Select a camp"
          searchPlaceholder="Search for camp..."
          containerStyle={{
            width: "80%",
            marginBottom: 20,
            zIndex: 2000, // 👈 Ensures it appears above others
            elevation: 2000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "#fafafa" }}
          onChangeValue={(value) => {
            if (value === "Clear") {
              setSelectedCamp(null);
              setFilters({ ...filters, camp: "" }); // Clear filter
            } else {
              setSelectedCamp(value);
              setFilters({ ...filters, camp: value });
            }
          }}
          onOpen={() => {
            setGenderOpen(false);
            setHomeOpen(false);
          }}
        />

        {/* HOME LOCATION DROPDOWN */}
        <DropDownPicker
          open={homeOpen}
          value={selectedHomeLocation}
          items={homeLocations}
          setOpen={setHomeOpen}
          setValue={setSelectedHomeLocation}
          setItems={setHomeLocations}
          searchable={true}
          placeholder="Select a home location"
          searchPlaceholder="Search for home location..."
          containerStyle={{
            width: "80%",
            marginBottom: 20,
            zIndex: 100, // 👈 Ensures it appears above others
            elevation: 1000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "white" }}
          onChangeValue={(value) => {
            if (value === "Clear") {
              setSelectedHomeLocation("");
              setFilters({ ...filters, homeLocation: "" }); // Clear filter
            } else {
              setSelectedHomeLocation(value);
              setFilters({ ...filters, homeLocation: value });
            }
          }}
          disabled={!selectedCamp} // Disable if no camp is selected
          onOpen={() => {
            setCampOpen(false);
            setGenderOpen(false);
          }}
        />

        {/* BUCKET SIZE SELECTION */}
        <TextInput
          label="Number of Time Buckets"
          keyboardType="numeric"
          value={numTimeBuckets.toString()}
          onChangeText={(text) =>
            setNumTimeBuckets(Math.min(5, Math.max(1, parseInt(text) || 1)))
          }
          style={{ marginBottom: 10 }}
        />

        {/* FIELD SELECTION FOR CHART */}
        <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 5 }}>
          Select Fields for Chart:
        </Text>
        {AVAILABLE_FIELDS.map((field) => (
          <View
            key={field}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <Checkbox
              status={selectedFields.includes(field) ? "checked" : "unchecked"}
              onPress={() => toggleFieldSelection(field)}
            />
            <Text>{field}</Text>
          </View>
        ))}

        {/* CHECKBOX FOR GRAPH */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <Checkbox
            status={showGraph ? "checked" : "unchecked"}
            onPress={handleShowGraphToggle}
          />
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

        <Button mode="contained" onPress={fetchAggregatedData}>
          Apply Filters
        </Button>

        {loading && (
          <ActivityIndicator size="large" style={{ marginTop: 20 }} />
        )}

        {aggregatedData && aggregatedData.aggregatedData && (
          <View style={{ marginTop: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold" }}>
              Total Patients: {aggregatedData.totalPatients}
            </Text>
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
          </View>
        )}

        {/* CHART DISPLAY */}

        {showGraph && chartData && (
          <View style={s.chartContainer}>
            <LineChart
              data={chartData}
              width={Dimensions.get("window").width * 0.45}
              height={400}
              fromZero={true} // Ensures Y-axis always starts at 0
              yAxisMax={100} // Forces the graph to scale up to 100%
              yAxisSuffix="%"
              onDataPointClick={({ index }) => {
                const valuesAtPoint = chartData.datasets.map((dataset) => ({
                  label: dataset.label, // Get dataset name
                  value: dataset.data[index], // Get value at this index
                }));
                const message = valuesAtPoint
                  .map(({ label, value }) => `${label}: ${value}%`)
                  .join("\n");
                alert(`Data at this point:\n${message}`);
              }}
              chartConfig={{
                backgroundGradientFrom: "#fff",
                backgroundGradientTo: "#eee",
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                propsForDots: {
                  r: "4",
                  strokeWidth: "2",
                  stroke: "#333",
                },
                formatYLabel: (value) => `${Math.round(value)}%`,
              }}
              yLabelsOffset={10} // Prevents overlap
              yAxisInterval={25} // Sets intervals at 0, 25, 50, 75, 100
              segments={4} // Ensures 4 equal segments
            />

            {/* Legend Below Chart */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                marginTop: 10,
                flexWrap: "wrap",
              }}
            >
              {legendData.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginHorizontal: 10,
                    marginBottom: 5,
                  }}
                >
                  <View
                    style={{
                      width: 12,
                      height: 12,
                      backgroundColor: item.color,
                      marginRight: 5,
                      borderRadius: 6,
                    }}
                  />
                  <Text style={{ fontSize: 14 }}>{item.field}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
