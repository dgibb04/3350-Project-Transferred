// GLOBAL STYLES - docs for StyleSheet in readme
import { StyleSheet, Platform } from "react-native";

let stylesheetWeb = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 50,
        flexDirection: 'column',
    },
    fitAreaContainer: {
        flex: 1,
        alignItems: 'center',
        width: '100%',
        paddingTop: 25,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingHorizontal: 16, 
        height: 60, 
        width: '100%',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    normalText: {
        fontSize: 16,
        margin: 5,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        maxWidth: 250,
        minWidth: 250,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    inputGroup: {
        minWidth: 450,
        margin: 5,
        marginTop: 15,
    },
    horizontalMenu: {
        display: 'flex',
        justifyContent: 'space-around',
        flexDirection: 'row',
        width: '100%',
    },
    normalButton: {
        padding: 12,
        backgroundColor: "#1895c7",
        borderRadius: 8,
        alignItems: "center",
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: "bold",
        margin: 5,
        minWidth: 200,
        maxWidth: 200,
    },
    clearButton: {
        padding: 12,
        backgroundColor: "#ff4444",
        borderRadius: 8,
        alignItems: "center",
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: "bold",
        margin: 5,
        minWidth: 200,
        maxWidth: 200,
    },
    scrollContainer: {
        flex: 1,
        width: '50%',
        backgroundColor: '#efefef',
        borderRadius: 8,
    },
    makeCenter: {
        alignItems: 'center',
    },
    
    picker: {
        height: 50,
        width: 450,
        margin: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
    },
    requiredText: {
        color: 'red',
        margin: 5,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: 60, 
        width: '100%',
    },
    questionText: {
        fontSize: 16,
        margin: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        margin: 10,
        marginTop: 50,
    },
    userRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 5,
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
    },
    userInfo: {
        flex: 1,
    },
    userText: {
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: "red",
        padding: 10,
        borderRadius: 5,
    },
    deleteButtonText: {
        color: "white",
        fontWeight: "bold",
    },
    patientCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
        minWidth: 400,
        margin: 5,
    },
    issueBox: {
        padding: 10,
        marginVertical: 10,
        backgroundColor: "#f9f9f9",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ddd",
    },
    groupBox: {
      padding: 10,
      marginVertical: 10,
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 8,
    },
    groupTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 5,
    },
    
});

let stylesheetMobile = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 50,
        flexDirection: 'column',
    },
    fitAreaContainer: {
        flex: 1,
        alignItems: 'center',
        width: '100%',
        paddingTop: 25,
    },
    header: {
        flexDirection: 'column ',
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingHorizontal: 16, 
        height: 60, 
        width: '100%',
        marginBottom: 25,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    normalText: {
        fontSize: 16,
        margin: 5,
        textAlign: 'center',
    },
    input: {
        width: '100%',
        maxWidth: 250,
        minWidth: 250,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    inputGroup: {
        minWidth: 250,
        margin: 5,
        marginTop: 15,
    },
    horizontalMenu: {
        display: 'flex',
        justifyContent: 'space-around',
        flexDirection: 'row',
        width: '100%',
    },
    normalButton: {
        padding: 12,
        backgroundColor: "#1895c7",
        borderRadius: 8,
        alignItems: "center",
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: "bold",
        margin: 5,
        minWidth: 100,
        maxWidth: 200,
    },
    clearButton: {
        padding: 12,
        backgroundColor: "#ff4444",
        borderRadius: 8,
        alignItems: "center",
        color: '#ffffff',
        textAlign: 'center',
        fontSize: 16,
        fontWeight: "bold",
        margin: 5,
        minWidth: 200,
        maxWidth: 200,
    },
    scrollContainer: {
        flex: 1,
        width: '85%',
        backgroundColor: '#efefef',
        borderRadius: 8,
        
    },
    makeCenter: {
        alignItems: 'center',
    },
    
    picker: {
        height: 50,
        width: 200,
        margin: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        backgroundColor: '#fff',
    },
    heading: {
        fontSize: 20,
        fontWeight: "bold",
    },
    requiredText: {
        color: 'red',
        margin: 5,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: 60, 
        width: '100%',
    },
    questionText: {
        fontSize: 16,
        margin: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        margin: 10,
        marginTop: 50,
    },
    mobileScrollView: {
        width: '100%',
    },
    userRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
        width: '100%'
    },
    userInfo: {
        flex: 1,
    },
    userText: {
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: "red",
        padding: 10,
        borderRadius: 5,
    },
    deleteButtonText: {
        color: "white",
        fontWeight: "bold",
    },
    patientCard: {
        padding: 16,
        marginBottom: 10,
        backgroundColor: "#ffffff",
        borderRadius: 8,
        elevation: 3,
        margin: 5,
        minWidth: '90%',
    },
    chartContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 15,
        width: "100%",
      },
      
      chartTitle: {
        fontSize: 18,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 5,
      },
      
      axisLabel: {
        fontSize: 14,
        fontWeight: "bold",
        textAlign: "center",
        marginTop: 5,
      },
      
    
    
});

let exportThisStylesheet = (Platform.OS == 'web') ? stylesheetWeb : stylesheetMobile;

export default exportThisStylesheet;