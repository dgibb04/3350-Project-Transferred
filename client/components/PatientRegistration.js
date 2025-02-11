// Patient Registration Form
// Can be accessed online or offline. Stores data locally if not logged in (synonomous with the user being offline)
import {
    ScrollView,
    Text,
    TextInput,
    View,
    Platform,
    Alert,
    TouchableOpacity,
} from "react-native";
import { useState } from 'react';

import DateTimePicker from '@react-native-community/datetimepicker';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {Picker} from '@react-native-picker/picker';

const s = require('../style');
import { useAuth } from "../contexts/AuthContext";

const questions = {
    healthCardNo: {
        val: '',
        initialVal: '',
        questionText: 'Health Card No / Government ID:', 
        required: true,
        type: 'string'
    }, // character varying(50) NOT NULL
    fullName: {
        val: '', 
        initialVal: '',
        questionText: 'Full Name:', 
        required: true,
        type: 'string'
    }, // character varying(255) NOT NULL
    language: {
        val: '', 
        initialVal: '',
        questionText: 'Primary Language Spoken:', 
        required: false,
        type: 'string'
    }, // character varying(255)
    homeLocation: {
        val: '', 
        initialVal: '',
        questionText: 'Home Location:',
        required: false,
        type: 'string'
    }, // character varying(255)
    dateOfBirth: {
        val: null, 
        initialVal: null,
        questionText: 'Date of Birth:',
        required: true,
        type: 'date'
    }, // date NOT NULL
    height: {
        val: '', 
        initialVal: '',
        questionText: 'Height:',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    weight: {
        val: '', 
        initialVal: '',
        questionText: 'Weight:',
        required: false,
        type: 'number'
    }, // numeric(10,2)
    healthcamp: {
        val: '', 
        initialVal: '',
        questionText: 'Health Camp Number:',
        required: true,
        type: 'int'
    }, // integer NOT NULL
    phoneNumber: {
        val: '', 
        initialVal: '',
        questionText: 'Phone Number:',
        required: false,
        type: 'phone'
    }, // character varying(255)
    email: {
        val: '', 
        initialVal: '',
        questionText: 'Email:',
        required: false,
        type: 'email'
    }, // character varying(255)
    gender: {
        val: '', 
        initialVal: '',
        questionText: 'Gender:',
        required: false,
        type: 'string'
    }, // character varying(50)
    relativeContactName: {
        val: '', 
        initialVal: '',
        questionText: 'Relative / Contact Person:',
        required: false,
        type: 'string'
    }, // character varying(255)
    relativeContactPhone: {
        val: '', 
        initialVal: '',
        questionText: 'Contact Phone Number:',
        required: false,
        type: 'phone'
    }, // character varying(255)
}

// Selection / picker example:
/*
    pickerTest: {
        val: '',
        initialVal: '',
        questionText: 'Test',
        required: false,
        type: 'picker',
        items: ['Op1', 'Op2', 'Op3']
    }
*/

const getInitialData = () => {
    let initialData = {}
    Object.keys(questions).forEach(question => {
        initialData[question] = questions[question].initialVal;
    });
    return initialData;
}

export default function PatientRegistration({ switchPage }) {

    // Auth is used to determine where to save data to (local or online), and where to return to
    const { isAuthenticated } = useAuth();
    // Should return to healthcareProvider home page if logged in, or to where the form is accessed when not logged in (if not logged in)
    const returnTo = isAuthenticated ? 'healthprodash' : 'offlinedashboard';

    const [formData, setFormData] = useState(getInitialData());
    const [errors, setErrors] = useState({});
    
    // Update the state to align with the form inputs
    const handleChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleClearForm = () => {
        if (Platform.OS === "web") {
            if (window.confirm("Are you sure? Form data will be lost.")) {
                setFormData(getInitialData()); // Reset form state
                setErrors([]); // Clear any error messages
            }
        } else {
            Alert.alert(
                "Are you sure?", 
                "Form data will be lost.",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "OK", onPress: () => {
                        setFormData(getInitialData()); // Reset form state
                        setErrors([]); // Clear any error messages
                    } }
                ]
            );
        }
    }
    
    const isFormValid = (data) => {
        
        const requiredQuestions = Object.keys(questions)
            .filter(question => questions[question].required)
        
        // Clear any old errors
        setErrors({});
        
        const newErrors = {};
        
        const addError = (question, text) => {
            // Initialize array at question property if it dne
            if (!newErrors[question]) {
                newErrors[question] = [];
            }
            newErrors[question].push(text);
        }
        
        // Check all required fields
        requiredQuestions.forEach(rQuestion => {
            if (!data[rQuestion] || data[rQuestion].toString().trim() === "") addError(rQuestion, 'Required!')
        });
        
        // Get date types and check them
        const dateQuestions = Object.keys(questions)
            .filter(question => questions[question].type == 'date')
        
        dateQuestions.forEach(dQuestion => {
            const date = new Date(formData[dQuestion]);
            if (isNaN(date.getTime())) {
                addError(dQuestion, 'Invalid date format.')
            } else if (date >= new Date()) {
                addError(dQuestion, 'Date must be in the past.')
            }
        });
        
        // Get email types and check them
        Object.keys(questions)
            .filter(q => questions[q].type === 'email')
            .forEach(eQuestion => {
                const email = formData[eQuestion] || "";
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (email == "") return;
                if (!emailRegex.test(email)) {
                    addError(eQuestion, 'Invalid email address.');
                }
            });

        // Get phone types and check them
        Object.keys(questions)
            .filter(q => questions[q].type === 'phone')
            .forEach(pQuestion => {
                const phone = formData[pQuestion] || "";
                const phoneRegex = /^(\+\d{1,2}\s)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/;
                if (phone == "") return;
                if (!phoneRegex.test(phone)) {
                    addError(pQuestion, 'Invalid phone number.\nPlease match one of the following:\n' +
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
            .filter(q => questions[q].type === 'number')
            .forEach(nQuestion => {
                const number = formData[nQuestion] || "";
                if (number == "") return;
                if (isNaN(number) || !/^\d+(\.\d+)?$/.test(number)) {
                    addError(nQuestion, 'Must be a valid number (e.g., 12.34).');
                }
            });
        
        
        // Get int types and check them (0)
        Object.keys(questions)
            .filter(q => questions[q].type === 'int')
            .forEach(iQuestion => {
                const int = formData[iQuestion] || "";
                if (int == "") return;
                if (!/^\d+$/.test(int)) {
                    addError(iQuestion, 'Must be a whole number.');
                }
            });
            
        // Dont allow HTML tags
        Object.keys(questions)
            .filter(q => questions[q].type === 'string')
            .forEach((question) => {
                const string = formData[question] || "";
                if (/<[^>]*>?/gm.test(string)) {
                    addError(question, 'Remove code!')
                }
            })

        setErrors(newErrors);
        
        return Object.keys(newErrors).length === 0;
    }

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
                    [
                        { text: "Cancel", style: "cancel" },
                        { text: "OK", onPress: () => submitForm() }
                    ]
                );
            }
            // Logic to save data
            function submitForm() {
            
                console.log("Data submitted!")
                // Send data to server or to local storage based on login state (auth)
                
                
                // Clear all data in the form
                setFormData(getInitialData());
                setErrors([]);
                
            }
        }
    }
    
    const handleBackPress = () => {
        
        // Allows going back without confirmation if no changes have been made to the form
        if (JSON.stringify(formData) === JSON.stringify(getInitialData())) return switchPage(returnTo);
        
        if (Platform.OS === "web") {
            if (window.confirm("Are you sure? Form data will be lost.")) {
                switchPage(returnTo);
            }
        } else {
            Alert.alert(
                "Are you sure?", 
                "Form data will be lost.",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "OK", onPress: () => switchPage(returnTo) }
                ]
            );
        }
    };
    
    const renderDatePicker = (question) => {
        if (Platform.OS === 'web') {
            return (
                <ReactDatePicker
                    selected={formData[question]}
                    onChange={(date) => handleChange(question, date)}
                    dateFormat="MM/dd/yyyy"
                    popperPlacement="bottom"
                    popperModifiers={{
                        offset: {
                            enabled: true,
                            offset: '0, 10px'
                        },
                    }}
                    portalId="root"
                />
            );
        } else if (Platform.OS === 'ios') {
            return (
                <DateTimePicker
                    value={formData[question] || new Date()}
                    mode="date"
                    display="default"
                    onChange={(e, newDate) => newDate && handleChange(question, newDate)}
                />
            );
        } else if (Platform.OS === 'android') {
            // This definitely doesnt work on android so test and fix it
            return (
                <Button
                    title="Select Date"
                    onPress={() => {<DateTimePicker
                        value={formData[question] || new Date()}
                        mode="date"
                        display="default"
                        onChange={(e, newDate) => newDate && handleChange(question, newDate)}
                    />}}
                />
            );
        }
    }
    
    const renderPicker = (question) => {
        if (questions[question].type !== 'picker') return null;
        if (questions[question].items.length <= 0) return null;
        return (
            <Picker
                selectedValue={formData[question]}
                onValueChange={(itemValue, itemIndex) =>
                    handleChange(question, itemValue)
                }>
                {questions[question].items.map((item, i) => <Picker.Item key={i} label={item} value={item} />)}
            </Picker>
        );
    }
    
    return (
        <ScrollView
            style={s.scrollContainer}
            keyboardShouldPersistTaps='handled'
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
            <Text style={s.heading}>Patient Registration Form</Text>
            
            <TouchableOpacity onPress={handleBackPress} style={s.backButton}>
                <Text style={s.normalButton}>Back</Text>
            </TouchableOpacity>
            
            {Object.keys(questions).map(question => {
                // Maps each question to a label, input field, and list of errors if any
                return (
                    <View key={question} style={s.inputGroup}>
                        <Text style={s.label}>{questions[question].questionText ? questions[question].questionText : "Question"}</Text>
                        {errors[question] && errors[question].map((e, index) => (
                            <Text key={index} style={s.requiredText}>{e}</Text>
                        ))}
                        {(() => {
                            const textBoxTypes = ['string', 'number', 'int', 'phone', 'email']
                            if (textBoxTypes.includes(questions[question].type)) {
                                return (
                                    <TextInput
                                        style={s.input}
                                        value={formData[question]}
                                        onChangeText={(value) => handleChange(question, value)}
                                    />
                                )
                            } else if (questions[question].type == 'date') {
                                return renderDatePicker(question);
                            } else if (questions[question].type == 'picker') {
                                return renderPicker(question);
                            }
                        })()}
                    </View>
                );
            })
            }
            
            <TouchableOpacity onPress={handleClearForm}>
                <Text style={s.normalButton}>Clear Form</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleSubmit}>
                <Text style={s.normalButton}>Submit</Text>
            </TouchableOpacity>
            
        </ScrollView>
    );
}