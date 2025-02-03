import { Text, View, TouchableOpacity } from "react-native";
import { useAuth } from "../contexts/AuthContext";
const s = require("../style");

export default function Home({ switchPage }) {
  const { handleLogout } = useAuth();

  return (
    <View style={s.container}>
      <Text style={s.title}>Data Care Data Collection</Text>
      <Text>Group 50</Text>
      
      <TouchableOpacity onPress={handleLogout}>
        <Text style={s.normalButton}>Logout</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => switchPage("Register")}>
        <Text style={s.normalButton}>Register</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => switchPage("ODash")}>
        <Text style={s.normalButton}>Log Patient Data (Online)</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => switchPage("PatientList")}>
        <Text style={s.normalButton}>Go to Patient List</Text>
      </TouchableOpacity>
      
    </View>
  );
}

