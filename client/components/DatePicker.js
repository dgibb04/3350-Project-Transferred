import React, { useState } from "react";
import { View, Platform, Button } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { TextInput, Modal } from "react-native-paper";

export default function DatePicker({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
}) {
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [webModalVisible, setWebModalVisible] = useState(false);
  const [isSelectingStart, setIsSelectingStart] = useState(true);

  const onChangeStart = (event, selectedDate) => {
    setShowStartPicker(false);
    if (selectedDate) setStartDate(selectedDate.toISOString().split("T")[0]);
  };

  const onChangeEnd = (event, selectedDate) => {
    setShowEndPicker(false);
    if (selectedDate) setEndDate(selectedDate.toISOString().split("T")[0]);
  };

  return (
    <View style={{ marginBottom: 10 }}>
      {/* MOBILE (Android/iOS) */}
      {Platform.OS !== "web" ? (
        <>
          <Button
            title="Select Start Date"
            onPress={() => setShowStartPicker(true)}
          />
          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="default"
              onChange={onChangeStart}
            />
          )}

          <Button
            title="Select End Date"
            onPress={() => setShowEndPicker(true)}
          />
          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display="default"
              onChange={onChangeEnd}
            />
          )}
        </>
      ) : (
        // WEB (Uses TextInput + Modal)
        <>
          <TextInput
            label="Start Date"
            value={startDate}
            onFocus={() => {
              setIsSelectingStart(true);
              setWebModalVisible(true);
            }}
          />
          <TextInput
            label="End Date"
            value={endDate}
            onFocus={() => {
              setIsSelectingStart(false);
              setWebModalVisible(true);
            }}
          />

          {/* Web Modal for Date Selection */}
          <Modal
            visible={webModalVisible}
            onDismiss={() => setWebModalVisible(false)}
          >
            <View style={{ padding: 20, backgroundColor: "white" }}>
              <input
                type="date"
                value={isSelectingStart ? startDate : endDate}
                onChange={(e) => {
                  const selectedDate = new Date(e.target.value);
                  if (isSelectingStart)
                    setStartDate(selectedDate.toISOString().split("T")[0]);
                  else setEndDate(selectedDate.toISOString().split("T")[0]);
                  setWebModalVisible(false);
                }}
              />
            </View>
          </Modal>
        </>
      )}
    </View>
  );
}
