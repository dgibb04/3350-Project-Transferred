// Creates a form based on a given object. Check PatientRegistration.js for an example of the object format
import {
  Text,
  TextInput,
  View,
  Platform,
  Alert,
  TouchableOpacity,
  Button,
  ScrollView,
} from "react-native";
import { useState, useEffect } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../contexts/AuthContext";

import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition"; // For Web
import Voice from "@react-native-voice/voice"; // For Mobile

import s from "../style";

const getInitialData = (questions) => {
  let initialData = {};
  Object.keys(questions).forEach((question) => {
    initialData[question] = questions[question].initialVal;
  });
  return initialData;
};

const FormGenerator = ({ questions, onSubmit, returnTo, switchPage, campData }) => {
  const { isAuthenticated } = useAuth();

  const [formData, setFormData] = useState(getInitialData(questions));
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(
    Platform.OS == "android" ? false : true
  );

  // states for speech-to-text
  const [isRecording, setIsRecording] = useState(false);
  const [currentField, setCurrentField] = useState(null);

  // Web Speech API Hook (for React-Speech-Recognition)
  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  useEffect(() => {
    if (Platform.OS !== "web") {
      Voice.onSpeechResults = (e) => {
        if (currentField) {
          setFormData((prevData) => ({
            ...prevData,
            [currentField]: (prevData[currentField] || "") + " " + e.value[0],
          }));
        }
      };
    }
    return () => {
      if (Platform.OS !== "web") Voice.destroy();
    };
  }, [currentField]);

  // Start Speech-to-Text
  const startRecording = (field) => {
    setCurrentField(field);
    setIsRecording(true);

    // Clear previous text in the field before recording
    setFormData((prevData) => ({ ...prevData, [field]: "" }));

    if (Platform.OS === "web") {
      if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
        alert("Speech recognition not supported in this browser.");
        return;
      }
      resetTranscript(); // Clear previous text
      SpeechRecognition.startListening({ continuous: true, language: "en-US" });
    } else {
      Voice.start("en-US").catch((err) => console.error(err));
    }
  };

  // Stop Speech-to-Text
  const stopRecording = () => {
    setIsRecording(false);

    if (Platform.OS === "web") {
      SpeechRecognition.stopListening();
      if (currentField) {
        setFormData((prevData) => ({
          ...prevData,
          [currentField]: (prevData[currentField] || "") + " " + transcript,
        }));
      }
    } else {
      Voice.stop();
    }
  };

  // Update the state to align with the form inputs
  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (Platform.OS === "android") setShowDatePicker(false);
  };

  const handleClearForm = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure? Form data will be lost.")) {
        setFormData(getInitialData(questions)); // Reset form state
        setErrors([]); // Clear any error messages
      }
    } else {
      Alert.alert("Are you sure?", "Form data will be lost.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: () => {
            setFormData(getInitialData(questions)); // Reset form state
            setErrors([]); // Clear any error messages
          },
        },
      ]);
    }
  };

  const isFormValid = (data) => {
    const requiredQuestions = Object.keys(questions).filter(
      (question) => questions[question].required
    );

    // Clear any old errors
    setErrors({});

    const newErrors = {};

    const addError = (question, text) => {
      // Initialize array at question property if it dne
      if (!newErrors[question]) {
        newErrors[question] = [];
      }
      newErrors[question].push(text);
    };

    // Check all required fields
    requiredQuestions.forEach((rQuestion) => {
      if (!data[rQuestion] || data[rQuestion].toString().trim() === "")
        addError(rQuestion, "Required!");
    });

    // Get date types and check them
    const dateQuestions = Object.keys(questions).filter(
      (question) => questions[question].type == "date"
    );

    dateQuestions.forEach((dQuestion) => {
      const date = new Date(formData[dQuestion]);
      if (isNaN(date.getTime())) {
        addError(dQuestion, "Invalid date format.");
      } else if (date >= new Date()) {
        addError(dQuestion, "Date must be in the past.");
      }
    });

    // Get email types and check them
    Object.keys(questions)
      .filter((q) => questions[q].type === "email")
      .forEach((eQuestion) => {
        const email = formData[eQuestion] || "";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email == "") return;
        if (!emailRegex.test(email)) {
          addError(eQuestion, "Invalid email address.");
        }
      });

    // Get phone types and check them
    Object.keys(questions)
      .filter((q) => questions[q].type === "phone")
      .forEach((pQuestion) => {
        const phone = formData[pQuestion] || "";
        const phoneRegex = /^(\+\d{1,2}\s)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/;
        if (phone == "") return;
        if (!phoneRegex.test(phone)) {
          addError(
            pQuestion,
            "Invalid phone number.\nPlease match one of the following:\n" +
              "123-456-7890\n" +
              "(123) 456-7890\n" +
              "123 456 7890\n" +
              "123.456.7890\n" +
              "+91 (123) 456-7890\n"
          );
        }
      });

    // Get number types and check them (00.00)
    Object.keys(questions)
      .filter((q) => questions[q].type === "number")
      .forEach((nQuestion) => {
        const number = formData[nQuestion] || "";
        if (number == "") return;
        if (isNaN(number) || !/^\d+(\.\d+)?$/.test(number)) {
          addError(nQuestion, "Must be a valid number (e.g., 12.34).");
        }
      });

    // Get int types and check them (0)
    Object.keys(questions)
      .filter((q) => questions[q].type === "int")
      .forEach((iQuestion) => {
        const int = formData[iQuestion] || "";
        if (int == "") return;
        if (!/^\d+$/.test(int)) {
          addError(iQuestion, "Must be a whole number.");
        }
      });

    // Dont allow HTML tags
    Object.keys(questions)
      .filter((q) => questions[q].type === "string")
      .forEach((question) => {
        const string = formData[question] || "";
        if (/<[^>]*>?/gm.test(string)) {
          addError(question, "Remove code!");
        }
      });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    // Check the form data is valid before allowing submission
    if (isFormValid(formData)) {
      // Check user wants to submit form
      if (Platform.OS === "web") {
        if (window.confirm("Submit form?")) {
          submitForm();
        }
      } else {
        Alert.alert(
          "Submit form?",
          "Are you sure you want to submit the form?", // Message (required for android)
          [
            { text: "Cancel", style: "cancel" },
            { text: "OK", onPress: () => submitForm() },
          ]
        );
      }
      // Logic to save data
      async function submitForm() {
        // Send data to parent to be then sent to database
        await onSubmit(formData);

        // Clear all data in the form
        setFormData(getInitialData(questions));
        setErrors([]);

      }
    }
  };

  const handleBackPress = () => {
    // Allows going back without confirmation if no changes have been made to the form
    if (JSON.stringify(formData) === JSON.stringify(getInitialData(questions)))
      return switchPage(returnTo);

    if (Platform.OS === "web") {
      if (window.confirm("Are you sure? Form data will be lost.")) {
        switchPage(returnTo);
      }
    } else {
      Alert.alert("Are you sure?", "Form data will be lost.", [
        { text: "Cancel", style: "cancel" },
        { text: "OK", onPress: () => switchPage(returnTo) },
      ]);
    }
  };

  const renderDatePicker = (question) => {
    if (Platform.OS === "web") {
      return (
        <ReactDatePicker
          selected={formData[question]}
          onChange={(date) => handleChange(question, date)}
          dateFormat="MM/dd/yyyy"
          popperPlacement="bottom"
          popperModifiers={{
            offset: {
              enabled: true,
              offset: "0, 10px",
            },
          }}
          portalId="root"
        />
      );
    } else if (Platform.OS === "ios") {
      return (
        <DateTimePicker
          value={formData[question] || new Date()}
          mode="date"
          display="default"
          onChange={(e, newDate) => newDate && handleChange(question, newDate)}
        />
      );
    } else if (Platform.OS === "android") {
      return (
        <View>
          <Text>
            {formData[question]
              ? formData[question].toISOString().split("T")[0]
              : ""}
          </Text>
          <Button
            title="Select Date"
            onPress={() => {
              setShowDatePicker(true);
            }}
          />
          {showDatePicker && (
            <DateTimePicker
              value={formData[question] || new Date()}
              mode="date"
              display="default"
              onChange={(e, newDate) =>
                newDate && handleChange(question, newDate)
              }
            />
          )}
        </View>
      );
    }
  };

  const renderPicker = (question) => {
    if (questions[question].type !== "picker") return null;
    
    const items = questions[question].questionText === "Health Camp Number:"
      ? [
        {label: "", value: "", disabled: true},
        ...campData
      ]
      : questions[question].items.map(item => ({
          label: item,
          value: item
        }));

    if (items.length == 0) return null;
    
    return (
      <Picker
        selectedValue={formData[question]}
        onValueChange={(itemValue) =>
          handleChange(question, itemValue)
        }
      >
        {items.map((item, i) => (
          <Picker.Item key={i} label={item.label} value={item.value}enabled={item.disabled !== true}/>
        ))}
      </Picker>
    );
  };

  return (
    <>
      <View style={s.row}>
        <TouchableOpacity onPress={handleBackPress}>
          <Text style={s.normalButton}>Back</Text>
        </TouchableOpacity>

        {!isAuthenticated && (
          <TouchableOpacity onPress={() => switchPage("ManageForms")}>
            <Text style={s.normalButton}>Manage Offline Forms</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: "#efefef",borderRadius: 8,marginVertical: 20}}
        contentContainerStyle={{ padding: 20, paddingBottom: 100}}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        {Object.keys(questions).map((question) => (
          <View key={question} style={s.inputGroup}>
            <Text style={s.questionText}>
              {questions[question].required && (
                <Text style={{ color: "red" }}>* </Text>
              )}
              {questions[question].questionText}
            </Text>
            {errors[question] &&
              errors[question].map((e, index) => (
                <Text key={index} style={s.requiredText}>
                  {e}
                </Text>
              ))}
            {(() => {
              if (
                ["string", "number", "int", "phone", "email"].includes(
                  questions[question].type
                )
              ) {
                return (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <TextInput
                      style={[s.input, { flex: 1, minWidth: 250 }]}
                      value={formData[question]}
                      onChangeText={(value) => handleChange(question, value)}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        isRecording ? stopRecording() : startRecording(question)
                      }
                    >
                      <Text style={s.micButton}>
                        {isRecording && currentField === question ? "🛑" : "🎤"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              } else if (questions[question].type === "date") {
                return renderDatePicker(question);
              } else if (questions[question].type === "picker") {
                return renderPicker(question);
              }
            })()}
          </View>
        ))}
      </ScrollView>
      <View style={s.row}>
        <TouchableOpacity onPress={handleClearForm}>
          <Text style={s.normalButton}>Clear Form</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSubmit}>
          <Text style={s.normalButton}>Submit</Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

export default FormGenerator;
