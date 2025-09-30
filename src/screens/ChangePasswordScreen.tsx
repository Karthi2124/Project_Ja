// ChangePasswordScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";

export default function ChangePasswordScreen({ navigation }: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (passwords.new !== passwords.confirm) {
      Alert.alert("Error", "New passwords don't match");
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert("Success", "Password changed successfully");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to change password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Change Password</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Current Password</Text>
          <TextInput
            style={CommonStyles.input}
            value={passwords.current}
            onChangeText={(text) => setPasswords({...passwords, current: text})}
            placeholder="Enter current password"
            secureTextEntry
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>New Password</Text>
          <TextInput
            style={CommonStyles.input}
            value={passwords.new}
            onChangeText={(text) => setPasswords({...passwords, new: text})}
            placeholder="Enter new password"
            secureTextEntry
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Confirm New Password</Text>
          <TextInput
            style={CommonStyles.input}
            value={passwords.confirm}
            onChangeText={(text) => setPasswords({...passwords, confirm: text})}
            placeholder="Confirm new password"
            secureTextEntry
          />
        </View>

        <TouchableOpacity 
          style={[CommonStyles.button, isLoading && styles.buttonDisabled]}
          onPress={handleChangePassword}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={CommonStyles.buttonText}>Change Password</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Profile" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  buttonDisabled: {
    opacity: 0.7,
  },
});