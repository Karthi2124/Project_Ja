import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";
import { useEmployee } from "../contexts/EmployeeContext";
import { TaskContext } from "../contexts/TaskContext"; // ✅ shared TaskContext
import { apiService } from "../services/api";

export default function DashboardScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState("Assigned");
  const [refreshing, setRefreshing] = useState(false);
  const { currentEmployee } = useEmployee();
  const { tasks, setTasks } = useContext(TaskContext); // ✅ fix: use setTasks

  const [loading, setLoading] = useState(true);

  // ✅ Fetch tasks from API and update context
  const fetchTasks = async () => {
    try {
      if (!currentEmployee?.empId) return;
      setLoading(true);
      const fetchedTasks = await apiService.getTasks(currentEmployee.empId);
      setTasks(fetchedTasks); // ✅ update global context
    } catch (error) {
      console.error("❌ Error fetching tasks:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [currentEmployee]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTasks();
  };

  // ✅ Group tasks dynamically by status
  const groupedTasks = {
    Assigned: tasks.filter(
      (t: any) => t.status === "Assigned" || t.status === "New"
    ),
    Ongoing: tasks.filter((t: any) => t.status === "In Progress"),
    Completed: tasks.filter(
      (t: any) => t.status === "Completed" || t.status === "Done"
    ),
  };

  const renderTaskItem = (task: any) => (
    <TouchableOpacity
      key={task._id || task.id}
      style={styles.taskItem}
      onPress={() =>
        navigation.navigate("TaskDetails", { taskId: task._id || task.id })
      }
      activeOpacity={0.7}
    >
      <View style={styles.taskContent}>
        <Text style={styles.taskTitle}>{task.title}</Text>
        <Text style={styles.taskDesc}>
          {task.description || "No description provided"}
        </Text>
        <View style={styles.taskFooter}>
          <Icon name="calendar-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.taskDate}>
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString()
              : "No date"}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.statusIndicator,
          {
            backgroundColor:
              task.status === "Completed" || task.status === "Done"
                ? Colors.success
                : task.status === "In Progress"
                ? Colors.accent
                : Colors.warning,
          },
        ]}
      />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View
          style={[
            CommonStyles.header,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={CommonStyles.headerTitle}>Dashboard</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 16 }]}>
            Loading tasks...
          </Text>
        </View>
        <BottomNav navigation={navigation} currentScreen="Dashboard" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View
        style={[
          CommonStyles.header,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={CommonStyles.headerTitle}>Dashboard</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome */}
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>Hello, {currentEmployee?.name}</Text>
          <Text style={styles.subWelcomeText}>Here’s your task overview</Text>
        </View>

        {/* STATS */}
        <View style={styles.statsContainer}>
          {["Assigned", "Ongoing", "Completed"].map((status) => (
            <View key={status} style={styles.statCard}>
              <View
                style={[
                  styles.statIconContainer,
                  {
                    backgroundColor:
                      status === "Assigned"
                        ? Colors.warning + "20"
                        : status === "Ongoing"
                        ? Colors.accent + "20"
                        : Colors.success + "20",
                  },
                ]}
              >
                <Image
                  source={
                    status === "Assigned"
                      ? require("../assets/assigned.png")
                      : status === "Ongoing"
                      ? require("../assets/ongoing.png")
                      : require("../assets/completed.png")
                  }
                  style={styles.statIcon}
                />
              </View>
              <Text style={styles.statLabel}>{status}</Text>
              <Text style={styles.statValue}>
                {groupedTasks[status].length}
              </Text>
            </View>
          ))}
        </View>

        {/* TAB BAR */}
        <View style={styles.tabBar}>
          {["Assigned", "Ongoing", "Completed"].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabButton,
                activeTab === tab && styles.activeTabButton,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.tabText, activeTab === tab && styles.activeTabText]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TASK LIST */}
        <View style={styles.taskSection}>
          {groupedTasks[activeTab].length > 0 ? (
            groupedTasks[activeTab].map((task: any) => renderTaskItem(task))
          ) : (
            <View style={styles.emptyContainer}>
              <Icon
                name="checkmark-done-circle-outline"
                size={50}
                color={Colors.textSecondary}
              />
              <Text style={styles.emptyText}>
                No {activeTab.toLowerCase()} tasks
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Dashboard" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { padding: 16, paddingBottom: 80 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  welcomeContainer: { marginBottom: 20 },
  welcomeText: { fontSize: 24, fontWeight: "bold", color: Colors.textPrimary },
  subWelcomeText: { fontSize: 16, color: Colors.textSecondary, marginTop: 4 },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 20,
    marginHorizontal: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statIcon: { width: 30, height: 30, resizeMode: "contain" },
  statLabel: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 24, fontWeight: "bold", color: Colors.primary },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: Colors.lightGray,
  },
  activeTabButton: { backgroundColor: Colors.primary },
  tabText: { fontSize: 14, color: Colors.textSecondary, fontWeight: "500" },
  activeTabText: { color: "#fff", fontWeight: "600" },
  taskSection: { marginTop: 8 },
  taskItem: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  taskContent: { flex: 1 },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  taskDesc: { fontSize: 14, color: Colors.textSecondary, marginBottom: 8 },
  taskFooter: { flexDirection: "row", alignItems: "center" },
  taskDate: { fontSize: 12, color: Colors.textSecondary, marginLeft: 4 },
  statusIndicator: { width: 8, height: 8, borderRadius: 4, marginLeft: 12 },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    textAlign: "center",
    color: Colors.textSecondary,
    marginTop: 16,
    fontSize: 16,
  },
});
