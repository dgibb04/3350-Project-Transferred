import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Picker } from "@react-native-picker/picker";

const RegistrationForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
  });

  const [errors, setErrors] = useState({});

  // Validate the form fields
  const validateFields = () => {
    let valid = true;
    let tempErrors = {};

    if (!formData.fullName.trim()) {
      valid = false;
      tempErrors.fullName = "Full Name is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email)) {
      valid = false;
      tempErrors.email = "Please enter a valid email.";
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      valid = false;
      tempErrors.phone = "Phone number must be 10 digits.";
    }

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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollView}>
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

          {/* Date of Birth */}
          <TextInput
            style={[
              styles.input,
              errors.dateOfBirth && { borderColor: "red", borderWidth: 1 },
            ]}
            placeholder="YYYY-MM-DD"
            value={formData.dateOfBirth}
            onChangeText={(text) =>
              setFormData((prevState) => ({ ...prevState, dateOfBirth: text }))
            }
          />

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
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollView: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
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
    width: "100%",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
  picker: {
    height: 50,
    width: "100%",
    marginBottom: 10,
    backgroundColor: "#fff",
  },
});

export default RegistrationForm;
