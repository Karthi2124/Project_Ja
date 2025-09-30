import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";
import { apiService } from "../services/api";

export default function TaskDetailsScreen({ navigation, route }: any) {
  const { taskId } = route.params;
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  // ✅ Fetch single task by ID
  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const data = await apiService.getTaskById(taskId);
      setTask(data);
    } catch (err) {
      console.error("❌ Fetch task error:", err);
      Alert.alert("Error", "Failed to load task details");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update only the status
  const updateStatus = async (status: string) => {
    try {
      const updated = await apiService.updateTask(task._id || task.id, { status });
      setTask(updated);
      Alert.alert("Success", `Task marked as ${status}`);
    } catch (err) {
      console.error("❌ Update task error:", err);
      Alert.alert("Error", "Failed to update status");
    }
  };

  if (loading || !task) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 12 }]}>
            Loading task details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      {/* Header */}
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Task Details</Text>
      </View>

      {/* Task Details */}
      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.card}>
          <Text style={Typography.title}>{task.title}</Text>
          <Text style={[Typography.body, { marginVertical: 8 }]}>
            {task.description || "No description provided"}
          </Text>

          <Text style={styles.detail}>
            <Text style={styles.label}>Assigned To: </Text>
            {task.assignedTo || "Unassigned"}
          </Text>

          <Text style={styles.detail}>
            <Text style={styles.label}>Due Date: </Text>
            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
          </Text>

          <Text style={styles.detail}>
            <Text style={styles.label}>Priority: </Text>
            {task.priority}
          </Text>

          <Text style={styles.detail}>
            <Text style={styles.label}>Status: </Text>
            {task.status}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={{ marginTop: 20 }}>
          {task.status !== "In Progress" && task.status !== "Completed" && (
            <TouchableOpacity
              style={CommonStyles.button}
              onPress={() => updateStatus("In Progress")}
            >
              <Text style={CommonStyles.buttonText}>Start Task</Text>
            </TouchableOpacity>
          )}

          {task.status === "In Progress" && (
            <TouchableOpacity
              style={[CommonStyles.button, { backgroundColor: Colors.success }]}
              onPress={() => updateStatus("Completed")}
            >
              <Text style={CommonStyles.buttonText}>Complete Task</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* ✅ Correct placement of BottomNav */}
      <BottomNav navigation={navigation} currentScreen="Tasks" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  detail: { marginTop: 8, fontSize: 14, color: Colors.textSecondary },
  label: { fontWeight: "600", color: Colors.textPrimary },
});
