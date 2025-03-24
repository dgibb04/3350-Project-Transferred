import React, { useState, useEffect, useCallback } from "react";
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
import { Button, TextInput, Checkbox, Modal } from "react-native-paper";
import { LineChart } from "react-native-chart-kit";
import s from "../style";
import { API_URL } from "../util/config";
import DropDownPicker from "react-native-dropdown-picker";
import DatePicker from "./DatePicker"; // web/mobile flexible

const FIELD_COLORS = ["#FF5733", "#33FF57", "#3357FF", "#F4C542", "#8D33FF"];
const AVAILABLE_FIELDS = [
  "lossofvision",
  "redness",
  "watering",
  "itching",
  "pain",
];

export default function AggregatedData({ switchPage }) {
  // filter fields
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [minWeight, setMinWeight] = useState("");
  const [maxWeight, setMaxWeight] = useState("");
  const [minHeight, setMinHeight] = useState("");
  const [maxHeight, setMaxHeight] = useState("");
  const [gender, setGender] = useState("");
  const [camp, setCamp] = useState("");
  const [homeLocation, setHomeLocation] = useState("");
  const [startDate, setStartDate] = useState("1980-01-01");
  const [endDate, setEndDate] = useState("2099-12-31");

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

    //Extract patient count per bucket
    const patientCounts = responses.map((res) => res?.totalPatients || 0);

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

    datasets.push({
      label: "yMax",
      data: Array(timeFrames.length).fill(100),
      color: () => `rgba(0,0,0,0)`,  // Fully transparent line
      strokeWidth: 0,                // No visible line
    });

    setChartData({
    labels: timeFrames.map(
      (frame, idx) =>
        `${frame.start.split("T")[0]} → ${frame.end.split("T")[0]}\nN=${patientCounts[idx]}`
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
    const filters = {
      minAge,
      maxAge,
      minWeight,
      maxWeight,
      minHeight,
      maxHeight,
      gender,
      camp,
      homeLocation,
      startDate,
      endDate,
    };
    let queryParams = new URLSearchParams(filters);

    console.log(queryParams);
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
      //validate value
      const validatedBuckets = Math.min(5, Math.max(1, parseInt(numTimeBuckets) || 1));
      let timeFrames = calculateTimeFrames(startDate, endDate, validatedBuckets);


      try {
        const responses = await Promise.all(
          timeFrames.map((frame) => {
            const bucketFilters = {
              minAge,
              maxAge,
              minWeight,
              maxWeight,
              minHeight,
              maxHeight,
              gender,
              camp,
              homeLocation,
              startDate: frame.start,
              endDate: frame.end,
            };
            const bucketQuery = new URLSearchParams(bucketFilters);
            return fetch(`${API_URL}/api/patient-data/aggregated?${bucketQuery}`, {
              headers: { Authorization: `Bearer ${token}` },
            })
              .then((res) => (res.status === 200 ? res.json() : null))
              .catch(() => null);
          })
        );

        responses.forEach((res, idx) => {
          console.log(`Bucket ${idx + 1} response:`, res);
        });
        

        const alignedResponses = responses.map((res) => res || { aggregatedData: {} });

        //Check if ALL responses are empty
        const hasValidData = alignedResponses.some((res) => 
          res.aggregatedData && Object.keys(res.aggregatedData).length > 0
        );

        if (hasValidData) {
          processChartData(alignedResponses, timeFrames);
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

  // handles numeric input fields
  const handleNumericInput = useCallback((text, oldState, setState) => {
    let value = text.trim();

    // If input is empty, clear state
    if (value === "") {
      setState("");
      return;
    }

    // If invalid, reset to old state
    if (isNaN(value)) {
      setState(oldState);
      return;
    }

    // Convert to number and check if it's non-negative
    let numValue = parseFloat(value);
    if (numValue < 0) numValue = 0;

    setState(numValue.toString());
  }, []);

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

        <TextInput
          label="Min Age (years)"
          keyboardType="numeric"
          value={minAge}
          onChangeText={(text) => handleNumericInput(text, minAge, setMinAge)}
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Age (years)"
          keyboardType="numeric"
          value={maxAge}
          onChangeText={(text) => handleNumericInput(text, maxAge, setMaxAge)}
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Min Height (cm)"
          keyboardType="numeric"
          value={minHeight}
          onChangeText={(text) =>
            handleNumericInput(text, minHeight, setMinHeight)
          }
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Height (cm)"
          keyboardType="numeric"
          value={maxHeight}
          onChangeText={(text) =>
            handleNumericInput(text, maxHeight, setMaxHeight)
          }
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Min Weight (kg)"
          keyboardType="numeric"
          value={minWeight}
          onChangeText={(text) =>
            handleNumericInput(text, minWeight, setMinWeight)
          }
          style={{ marginBottom: 10 }}
        />
        <TextInput
          label="Max Weight (kg)"
          keyboardType="numeric"
          value={maxWeight}
          onChangeText={(text) =>
            handleNumericInput(text, maxWeight, setMaxWeight)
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
            zIndex: 3000,
            elevation: 3000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "#fafafa" }}
          onChangeValue={(value) => {
            setSelectedGender(value !== "Clear" ? value : null);
            setGender(value && value !== "Clear" ? value : "");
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
            zIndex: 2000,
            elevation: 2000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "#fafafa" }}
          onChangeValue={(value) => {
            setSelectedCamp(value !== "Clear" ? value : null);
            setCamp(value && value !== "Clear" ? value : "");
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
            zIndex: 100,
            elevation: 1000,
          }}
          style={s.dropdown}
          dropDownStyle={{ backgroundColor: "white" }}
          onChangeValue={(value) => {
            setSelectedHomeLocation(value !== "Clear" ? value : null);
            setHomeLocation(value && value !== "Clear" ? value : "");
          }}
          disabled={!selectedCamp} // Disable if no camp is selected
          onOpen={() => {
            setCampOpen(false);
            setGenderOpen(false);
          }}
        />

        {/* DATE PICKER */}
        <DatePicker
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
        />

        {/* BUCKET SIZE SELECTION */}
        <TextInput
          label="Number of Time Buckets"
          keyboardType="numeric"
          value={numTimeBuckets}
          onChangeText={setNumTimeBuckets}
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

        
      </ScrollView>
    {/* CHART DISPLAY */}

    {showGraph && chartData && (
          <View style={[s.chartContainer,  { paddingTop: 30 }]}>
            <LineChart
              data={chartData}
              width={Dimensions.get("window").width * 0.6}
              height={400}
              fromZero={true} // Ensures Y-axis always starts at 0
              yAxisSuffix="%"
              yLabelsOffset={20}
              xLabelsOffset={10}
              segments={4} // Ensures 4 equal segments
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
            <Button
              mode="outlined"
              style={{ marginVertical: 10 }}
              onPress={() => setChartData(null)}
            >
              Clear Chart
            </Button>
          </View>
          
        )}

      

    </View>
  );
}
