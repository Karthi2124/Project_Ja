/* eslint-disable react-native/no-inline-styles */
import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, Typography } from "../styles";
import { useEmployee } from "../contexts/EmployeeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen({ navigation }: any) {
  const { loginEmployee, isLoading, currentEmployee } = useEmployee();

  // Redirect if already logged in
  useEffect(() => {
    if (currentEmployee && !isLoading) {
      navigation.replace("Dashboard");
    }
  }, [currentEmployee, isLoading, navigation]);

  const handleFingerprintLogin = async () => {
    try {
      const stored = await AsyncStorage.getItem("currentEmployee");
      if (stored) {
        const emp = JSON.parse(stored);
        loginEmployee(emp);
        Alert.alert("Success", `Welcome back ${emp.name}!`);
        navigation.replace("Dashboard");
      } else {
        Alert.alert("Error", "No registered employee found. Please register first.");
      }
    } catch (err) {
      console.error("Error during fingerprint login:", err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  const handleRegister = () => {
    navigation.navigate("Register");
  };

  // Show loading indicator while checking authentication status
  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.centerContent]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={[Typography.body, { marginTop: 16 }]}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Image
          source={require("../assets/login.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.brandName}>Jay Jay Mills</Text>
      </View>

      <View style={styles.titleContainer}>
        <Text style={Typography.header}>Login</Text>
        <Text style={Typography.caption}>Login to Continue</Text>
      </View>

      <View style={styles.container}>
        <TouchableOpacity
          style={styles.fingerprintButton}
          onPress={handleFingerprintLogin}
        >
          <Icon name="finger-print-outline" size={50} color={Colors.primary} />
          <Text style={styles.fingerprintText}>Login with Fingerprint</Text>
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <Text style={Typography.caption}>Don't have an account?</Text>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={styles.registerLink}> Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginTop: 60,
    marginBottom: 20,
  },
  logo: {
    width: 200,
    height: 150,
    marginBottom: 15,
  },
  brandName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.textPrimary,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 40,
    marginTop: 30,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  fingerprintButton: {
    backgroundColor: Colors.lightGray,
    paddingVertical: 40,
    paddingHorizontal: 60,
    borderRadius: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 5,
    elevation: 4,
  },
  fingerprintText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  registerContainer: {
    flexDirection: "row",
    marginTop: 30,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.primary,
  },
});
