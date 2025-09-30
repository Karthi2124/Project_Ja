import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"; // ✅ updated import
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import { useEmployee } from "../contexts/EmployeeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiService } from "../services/api"; // ✅ backend API service

export default function RegisterScreen({ navigation }: any) {
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const { loginEmployee } = useEmployee();

  const handleRegister = async () => {
    if (!employeeId.trim() || !name.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill Employee ID, Name, and Password");
      return;
    }

    try {
      // ✅ Call backend API to register employee
      const emp = await apiService.registerEmployee(
        employeeId.toUpperCase(),
        name,
        department || "General",
        password
      );

      // ✅ Save employee to AsyncStorage for persistence
      await AsyncStorage.setItem("currentEmployee", JSON.stringify(emp));

      // ✅ Update context
      loginEmployee(emp);

      Alert.alert("Success", `Welcome ${emp.name}!`);
      navigation.replace("Dashboard");
    } catch (err: any) {
      console.error("❌ Registration error:", err);
      Alert.alert(
        "Error",
        err.message || "Registration failed. Please try again."
      );
    }
  };

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require("../assets/login.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.brand}>Jay Jay Mills</Text>
      </View>

      {/* Form */}
      <View style={styles.container}>
        <Text style={Typography.header}>Register</Text>

        {/* Employee ID */}
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Employee ID</Text>
          <TextInput
            style={CommonStyles.input}
            value={employeeId}
            onChangeText={setEmployeeId}
            placeholder="Enter your employee ID (e.g., E001)"
            placeholderTextColor={Colors.textSecondary}
            autoCapitalize="characters"
          />
        </View>

        {/* Name */}
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Name</Text>
          <TextInput
            style={CommonStyles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        {/* Department */}
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Department</Text>
          <TextInput
            style={CommonStyles.input}
            value={department}
            onChangeText={setDepartment}
            placeholder="Enter department (optional)"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        {/* Password */}
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Password</Text>
          <TextInput
            style={CommonStyles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor={Colors.textSecondary}
            secureTextEntry
          />
        </View>

        {/* Register Button */}
        <TouchableOpacity style={CommonStyles.button} onPress={handleRegister}>
          <Text style={CommonStyles.buttonText}>Register</Text>
        </TouchableOpacity>

        {/* Back to Login */}
        <TouchableOpacity
          style={styles.backContainer}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={20} color={Colors.primary} />
          <Text style={styles.backText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 30,
  },
  logo: {
    width: 80,
    height: 80,
  },
  brand: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.primary,
    marginTop: 10,
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  backContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
  },
  backText: {
    marginLeft: 8,
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "500",
  },
});
