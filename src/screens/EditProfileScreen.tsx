// EditProfileScreen.tsx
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
import { useEmployee } from "../contexts/EmployeeContext";

export default function EditProfileScreen({ navigation }: any) {
  const { currentEmployee } = useEmployee();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: currentEmployee?.name || "",
    email: currentEmployee?.email || "",
    phone: currentEmployee?.phone || "",
    department: currentEmployee?.department || "",
    position: currentEmployee?.position || "",
  });

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert("Success", "Profile updated successfully");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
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
        <Text style={CommonStyles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Full Name *</Text>
          <TextInput
            style={CommonStyles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({...formData, name: text})}
            placeholder="Enter your full name"
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Email Address *</Text>
          <TextInput
            style={CommonStyles.input}
            value={formData.email}
            onChangeText={(text) => setFormData({...formData, email: text})}
            placeholder="Enter your email"
            keyboardType="email-address"
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Phone Number</Text>
          <TextInput
            style={CommonStyles.input}
            value={formData.phone}
            onChangeText={(text) => setFormData({...formData, phone: text})}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Department</Text>
          <TextInput
            style={CommonStyles.input}
            value={formData.department}
            onChangeText={(text) => setFormData({...formData, department: text})}
            placeholder="Enter your department"
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Position</Text>
          <TextInput
            style={CommonStyles.input}
            value={formData.position}
            onChangeText={(text) => setFormData({...formData, position: text})}
            placeholder="Enter your position"
          />
        </View>

        <TouchableOpacity 
          style={[CommonStyles.button, isLoading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={CommonStyles.buttonText}>Save Changes</Text>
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