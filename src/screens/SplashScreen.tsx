import React, { useEffect } from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator } from "react-native";
import { Colors,  } from "../styles";
import { useEmployee } from "../contexts/EmployeeContext";

export default function SplashScreen({ navigation }: any) {
  const { currentEmployee, isLoading } = useEmployee();

  useEffect(() => {
    const timer = setTimeout(() => {
      // If already logged in, go to Dashboard
      if (currentEmployee && !isLoading) {
        navigation.replace("Dashboard");
      } else {
        // Otherwise, go to Login
        navigation.replace("Login");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigation, currentEmployee, isLoading]);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.text}>Jay Jay Mills</Text>
      <ActivityIndicator size="large" color="white" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  text: {
    color: "white",
    fontSize: 28,
    fontWeight: "bold",
  },
  loader: {
    marginTop: 20,
  },
});