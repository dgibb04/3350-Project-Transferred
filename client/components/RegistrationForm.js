import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Picker,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker"; // Install via `npm install @react-native-community/datetimepicker`

const RegistrationForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: new Date(),
    gender: "",
  });

  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Validate the form fields
  const validateFields = () => {
    let valid = true;
    let tempErrors = {};

    // Full Name Validation
    if (!formData.fullName.trim()) {
      valid = false;
      tempErrors.fullName = "Full Name is required.";
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email)) {
      valid = false;
      tempErrors.email = "Please enter a valid email.";
    }

    // Phone Validation
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      valid = false;
      tempErrors.phone = "Phone number must be 10 digits.";
    }

    // Gender Validation
    if (!formData.gender) {
      valid = false;
      tempErrors.gender = "Please select your gender.";
    }

    setErrors(tempErrors);
    return valid;
  };

  const handleSubmit = () => {
    if (validateFields()) {
      Alert.alert("Success", "Form submitted successfully!", [{ text: "OK" }]);
      console.log("Form Data:", formData);
    } else {
      Alert.alert("Validation Error", "Please fix the errors and try again.", [
        { text: "OK" },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Patient Registration</Text>

      {/* Full Name Input */}
      <TextInput
        style={[
          styles.input,
          errors.fullName && { borderColor: "red", borderWidth: 1 },
        ]}
        placeholder="Full Name"
        value={formData.fullName}
        onChangeText={(text) =>
          setFormData((prevState) => ({ ...prevState, fullName: text }))
        }
      />
      {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}

      {/* Email Input */}
      <TextInput
        style={[
          styles.input,
          errors.email && { borderColor: "red", borderWidth: 1 },
        ]}
        placeholder="Email Address"
        keyboardType="email-address"
        value={formData.email}
        onChangeText={(text) =>
          setFormData((prevState) => ({ ...prevState, email: text }))
        }
      />
      {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

      {/* Phone Input */}
      <TextInput
        style={[
          styles.input,
          errors.phone && { borderColor: "red", borderWidth: 1 },
        ]}
        placeholder="Phone Number"
        keyboardType="numeric"
        value={formData.phone}
        onChangeText={(text) =>
          setFormData((prevState) => ({ ...prevState, phone: text }))
        }
      />
      {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

      {/* Date of Birth Picker */}
      <TouchableOpacity
        style={styles.datePicker}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.dateText}>
          {formData.dateOfBirth.toDateString()}
        </Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={formData.dateOfBirth}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setFormData((prevState) => ({
                ...prevState,
                dateOfBirth: selectedDate,
              }));
            }
          }}
        />
      )}

      {/* Gender Picker */}
      <Picker
        selectedValue={formData.gender}
        style={styles.picker}
        onValueChange={(itemValue) =>
          setFormData((prevState) => ({ ...prevState, gender: itemValue }))
        }
      >
        <Picker.Item label="Select Gender" value="" />
        <Picker.Item label="Male" value="Male" />
        <Picker.Item label="Female" value="Female" />
        <Picker.Item label="Other" value="Other" />
      </Picker>
      {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}

      {/* Submit Button */}
      <Button title="Submit" onPress={handleSubmit} />
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
  datePicker: {
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  dateText: {
    color: "#333",
  },
  picker: {
    height: 50,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
});

export default RegistrationForm;
