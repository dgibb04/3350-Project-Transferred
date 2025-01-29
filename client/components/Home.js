import { Text, View, Button } from "react-native";
import { useAuth } from "../contexts/AuthContext";
const s = require("../style");

export default function Home({ switchPage }) {
  const { handleLogout } = useAuth();

  return (
    <View style={s.container}>
      <Text style={s.title}>Data Care Data Collection</Text>
      <Text>Group 50</Text>
      <Button title="Logout" onPress={handleLogout} />
      <Button title="Register" onPress={() => switchPage("Register")} />
      <Button title="Use offline" onPress={() => switchPage("ODash")} />
      <Button title="Go to Patient History" onPress={() => switchPage("patientvisits")}/>
    </View>
  );
}

