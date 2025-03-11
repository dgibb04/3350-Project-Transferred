import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import s from '../style';

const Dropdown = ({ options, selected, onValueChange }) => {
    const [open, setOpen] = useState(false)

    const handleSelect = (option) => {
        onValueChange(option);
        setOpen(false);
    }

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.center} onPress={() => setOpen(!open)}>
                <Text style={s.normalButton}>{selected} ▼</Text>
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
        maxWidth: 250,
        marginVertical: 10,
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
        justifyContent: 'center',
    },
    option: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
    },
    optionText: {
        fontSize: 16,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default Dropdown;