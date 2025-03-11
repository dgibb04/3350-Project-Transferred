import { View, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import s from "../style";

export default function Header() {
    const { isAuthenticated, handleLogout } = useAuth();

    return (
        <View style={s.header}>
            <Text style={s.headerTitle}>Data Care Data Collection</Text>
            <Text style={s.headerTitle}>Group 50</Text>
            {isAuthenticated ? (
                <TouchableOpacity onPress={handleLogout}>
                    <Text style={s.normalButton}>Logout</Text>
                </TouchableOpacity>
            ) : (
                null
            )}
        </View>
    );
}