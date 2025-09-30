
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";
import { useEmployee } from "../contexts/EmployeeContext";
import { apiService } from "../services/api";

export default function ProfileScreen({ navigation }: any) {
  const { currentEmployee, logoutEmployee } = useEmployee();
  const [stats, setStats] = useState({ completed: 0, pending: 0, overdue: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    fetchEmployeeStats();
  }, []);

  const fetchEmployeeStats = async () => {
    try {
      setIsLoading(true);
      const tasks = await apiService.getTasks();

      const employeeTasks = tasks.filter(
        (task) => task.assignedTo === currentEmployee?.id
      );

      const completed = employeeTasks.filter(
        (task) => task.status === "Completed"
      ).length;
      const pending = employeeTasks.filter(
        (task) => task.status === "Assigned" || task.status === "In Progress"
      ).length;
      const overdue = employeeTasks.filter(
        (task) =>
          new Date(task.dueDate) < new Date() && task.status !== "Completed"
      ).length;

      setStats({ completed, pending, overdue });
    } catch (error) {
      console.error("Error fetching employee stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: () => {
          logoutEmployee();
          navigation.replace("Login");
        },
        style: "destructive",
      },
    ]);
  };

  // ✅ Navigation handlers
  const handleEditProfile = () => navigation.navigate("EditProfile");
  const handleChangePassword = () => navigation.navigate("ChangePassword");
  const handleHelpSupport = () => navigation.navigate("HelpSupport");
  const handleSettings = () => navigation.navigate("Settings");

  const StatCard = ({ title, value, icon, color }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View
        style={[styles.statIconContainer, { backgroundColor: color + "20" }]}
      >
        <Icon name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
  );

  if (!currentEmployee) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={CommonStyles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={CommonStyles.headerTitle}>Profile</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={Typography.body}>
            No employee data found. Please login again.
          </Text>
          <TouchableOpacity
            style={CommonStyles.button}
            onPress={() => navigation.replace("Login")}
          >
            <Text style={CommonStyles.buttonText}>Go to Login</Text>
          </TouchableOpacity>
        </View>
        <BottomNav navigation={navigation} currentScreen="Profile" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={handleEditProfile}>
          <Icon name="create-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={CommonStyles.container}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image
              source={{
                uri: `https://ui-avatars.com/api/?name=${currentEmployee.name}&background=162447&color=fff&size=128`,
              }}
              style={styles.avatar}
            />
            <View style={styles.onlineIndicator} />
          </View>

          <Text style={styles.profileName}>{currentEmployee.name}</Text>
          <Text style={styles.profileRole}>{currentEmployee.position}</Text>

          <View style={styles.statsContainer}>
            <StatCard
              title="Completed"
              value={stats.completed}
              icon="checkmark-done"
              color={Colors.success}
            />
            <StatCard
              title="Pending"
              value={stats.pending}
              icon="time"
              color={Colors.warning}
            />
            <StatCard
              title="Overdue"
              value={stats.overdue}
              icon="alert-circle"
              color={Colors.error}
            />
          </View>
        </View>

        {/* Actions */}
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Quick Actions</Text>
          <View style={styles.actionsCard}>
            <TouchableOpacity style={styles.actionItem} onPress={handleEditProfile}>
              <Icon name="create-outline" size={22} color={Colors.primary} />
              <Text style={styles.actionText}>Edit Profile</Text>
              <Icon
                name="chevron-forward"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleChangePassword}>
              <Icon name="key-outline" size={22} color={Colors.primary} />
              <Text style={styles.actionText}>Change Password</Text>
              <Icon
                name="chevron-forward"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleHelpSupport}>
              <Icon name="help-circle-outline" size={22} color={Colors.primary} />
              <Text style={styles.actionText}>Help & Support</Text>
              <Icon
                name="chevron-forward"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionItem} onPress={handleSettings}>
              <Icon name="settings-outline" size={22} color={Colors.primary} />
              <Text style={styles.actionText}>Settings</Text>
              <Icon
                name="chevron-forward"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, isLoading && styles.buttonDisabled]}
          onPress={handleLogout}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutText}>Logout</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Profile" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  profileName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    color: Colors.primary,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: "center",
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoContent: {
    marginLeft: 16,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: "500",
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
    marginLeft: 16,
  },
  actionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  actionText: {
    fontSize: 16,
    color: Colors.textPrimary,
    marginLeft: 16,
    flex: 1,
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.error,
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});