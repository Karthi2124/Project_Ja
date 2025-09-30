/* eslint-disable react-native/no-inline-styles */
// SettingsScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";
import { useEmployee } from "../contexts/EmployeeContext";

export default function SettingsScreen({ navigation }: any) {
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    sound: true,
    vibration: true,
    autoSync: true,
  });
  const { currentEmployee, logoutEmployee } = useEmployee();

  const toggleSetting = (key: string) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Logout", 
          onPress: () => {
            logoutEmployee();
            navigation.replace("Login");
          },
          style: "destructive"
        }
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    description, 
    value, 
    onValueChange, 
    isSwitch = true 
  }: any) => (
    <TouchableOpacity 
      style={styles.settingItem}
      onPress={isSwitch ? undefined : onValueChange}
      activeOpacity={isSwitch ? 1 : 0.7}
    >
      <View style={styles.settingIcon}>
        <Icon name={icon} size={24} color={Colors.primary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {description && <Text style={styles.settingDescription}>{description}</Text>}
      </View>
      {isSwitch ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: Colors.border, true: Colors.primary + '80' }}
          thumbColor={value ? Colors.primary : Colors.lightGray}
        />
      ) : (
        <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Settings</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={styles.profileSection}>
          <View style={styles.profileAvatar}>
            <Icon name="person" size={32} color={Colors.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{currentEmployee?.name}</Text>
            <Text style={styles.profileRole}>{currentEmployee?.position}</Text>
            <Text style={styles.profileDepartment}>{currentEmployee?.department}</Text>
          </View>
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Preferences</Text>
          <SettingItem
            icon="notifications-outline"
            title="Notifications"
            description="Receive task notifications and alerts"
            value={settings.notifications}
            onValueChange={() => toggleSetting("notifications")}
          />
          <SettingItem
            icon="moon-outline"
            title="Dark Mode"
            description="Switch to dark theme"
            value={settings.darkMode}
            onValueChange={() => toggleSetting("darkMode")}
          />
          <SettingItem
            icon="volume-high-outline"
            title="Sound"
            description="Enable sound notifications"
            value={settings.sound}
            onValueChange={() => toggleSetting("sound")}
          />
          <SettingItem
            icon="phone-portrait-outline"
            title="Vibration"
            description="Enable vibration for notifications"
            value={settings.vibration}
            onValueChange={() => toggleSetting("vibration")}
          />
          <SettingItem
            icon="sync-outline"
            title="Auto Sync"
            description="Automatically sync data"
            value={settings.autoSync}
            onValueChange={() => toggleSetting("autoSync")}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Account</Text>
          <SettingItem
            icon="person-outline"
            title="Edit Profile"
            isSwitch={false}
            onValueChange={() => navigation.navigate("EditProfile")}
          />
          <SettingItem
            icon="key-outline"
            title="Change Password"
            isSwitch={false}
            onValueChange={() => navigation.navigate("ChangePassword")}
          />
          <SettingItem
            icon="language-outline"
            title="Language"
            description="English"
            isSwitch={false}
            onValueChange={() => navigation.navigate("Language")}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Support</Text>
          <SettingItem
            icon="help-circle-outline"
            title="Help & Support"
            isSwitch={false}
            onValueChange={() => navigation.navigate("Help")}
          />
          <SettingItem
            icon="document-text-outline"
            title="Terms & Conditions"
            isSwitch={false}
            onValueChange={() => navigation.navigate("Terms")}
          />
          <SettingItem
            icon="shield-checkmark-outline"
            title="Privacy Policy"
            isSwitch={false}
            onValueChange={() => navigation.navigate("Privacy")}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>About</Text>
          <SettingItem
            icon="information-circle-outline"
            title="App Version"
            description="v1.0.0"
            isSwitch={false}
            onValueChange={() => {}}
          />
        </View>

        <TouchableOpacity 
          style={[CommonStyles.button, styles.logoutButton]}
          onPress={handleLogout}
        >
          <Icon name="log-out-outline" size={20} color="#fff" />
          <Text style={[CommonStyles.buttonText, { marginLeft: 8 }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Settings" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 2,
  },
  profileDepartment: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingIcon: {
    width: 40,
    alignItems: "center",
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    backgroundColor: Colors.error,
    marginTop: 20,
  },
});