import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const Dropdown = () => {
  const [selected, setSelected] = useState("User Role");
  const [open, setOpen] = useState(false)

  const options = ["Administrator", "Healthcare Worker", "Data Analyst"];

  const handleSelect = (option) => {
    setSelected(option);
    setOpen(false);
  }

  return (
    <View style={styles.container}>
        <TouchableOpacity onPress={() => setOpen(!open)} style={styles.button}>
            <Text style={styles.buttonText}>{selected} ▼</Text>
        </TouchableOpacity>
        {open && (
            <View style={styles.dropdown}>
            {options.map((option) => (
                <TouchableOpacity
                key={option}
                onPress={() => handleSelect(option)}
                style={styles.option}
                >
                <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
            ))}
            </View>
        )}
    </View>
    );
};



const styles = StyleSheet.create({
container: {
    width: "100%",
    marginVertical: 10,
},
button: {
    padding: 12,
    backgroundColor: "#007bff",
    borderRadius: 5,
    alignItems: "center",
},
buttonText: {
    color: "white",
    fontWeight: "bold",
},
dropdown: {
    marginTop: 5,
    backgroundColor: "white",
    borderRadius: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
},
option: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
},
optionText: {
    fontSize: 16,
},
});

export default Dropdown;