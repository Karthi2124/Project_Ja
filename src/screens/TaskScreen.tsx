/* eslint-disable react-native/no-inline-styles */
import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles } from "../styles";
import BottomNav from "../components/BottomNav";
import { TaskContext } from "../contexts/TaskContext"; // ✅ use TaskContext

export default function TaskScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<"New" | "In Progress" | "Done">(
    "New"
  );
  const { tasks } = useContext(TaskContext); // ✅ get tasks from context

  // ✅ Filter by tab
  const filteredTasks = tasks.filter((task) => {
    switch (activeTab) {
      case "New":
        return task.status === "New" || task.status === "Assigned";
      case "In Progress":
        return task.status === "In Progress";
      case "Done":
        return task.status === "Completed" || task.status === "Done";
      default:
        return true;
    }
  });

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.taskItem}
      onPress={() =>
        navigation.navigate("TaskDetails", { taskId: item._id || item.id })
      }
      activeOpacity={0.7}
    >
      <View style={styles.taskContent}>
        <View style={styles.taskHeader}>
          <Text style={styles.taskTitle}>{item.title}</Text>
          <View
            style={[
              styles.statusBadge,
              (item.status === "New" || item.status === "Assigned") &&
                styles.statusScheduled,
              item.status === "In Progress" && styles.statusInProgress,
              (item.status === "Completed" || item.status === "Done") &&
                styles.statusDone,
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.taskDescription}>{item.description}</Text>
        <View style={styles.taskDetails}>
          <View style={styles.detailItem}>
            <Icon
              name="calendar-outline"
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.detailText}>
              {item.dueDate
                ? new Date(item.dueDate).toLocaleDateString()
                : "No Date"}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Icon
              name="flag-outline"
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.detailText}>{item.priority}</Text>
          </View>
        </View>
      </View>
      <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <View style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <Text style={CommonStyles.headerTitle}>Tasks</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {["New", "In Progress", "Done"].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab as any)}
            style={[
              styles.tabButton,
              activeTab === tab && styles.activeTabButton,
            ]}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item, index) =>
          (item._id || item.id || index).toString()
        } // ✅ Safe key
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="checkmark-done-circle-outline"
              size={50}
              color={Colors.textSecondary}
            />
            <Text style={styles.emptyText}>
              No {activeTab.toLowerCase()} tasks found
            </Text>
          </View>
        }
      />

      {/* Add Task Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("AddTask")}
      >
        <Icon name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <BottomNav navigation={navigation} currentScreen="Tasks" />
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  tabButton: { flex: 1, alignItems: "center", paddingVertical: 16 },
  activeTabButton: { borderBottomWidth: 3, borderBottomColor: Colors.primary },
  tabText: { fontSize: 16, color: Colors.textSecondary },
  activeTabText: { color: Colors.primary, fontWeight: "600" },
  listContainer: { padding: 16, paddingBottom: 80 },
  taskItem: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  taskContent: { flex: 1 },
  taskHeader: { flexDirection: "row", justifyContent: "space-between" },
  taskTitle: { fontSize: 16, fontWeight: "600", color: Colors.textPrimary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusScheduled: { backgroundColor: Colors.warning + "20" },
  statusInProgress: { backgroundColor: Colors.accent + "20" },
  statusDone: { backgroundColor: Colors.success + "20" },
  statusText: { fontSize: 12, fontWeight: "600" },
  taskDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  taskDetails: { flexDirection: "row", flexWrap: "wrap" },
  detailItem: { flexDirection: "row", alignItems: "center", marginRight: 16 },
  detailText: { fontSize: 12, color: Colors.textSecondary, marginLeft: 4 },
  emptyContainer: { alignItems: "center", justifyContent: "center", padding: 40 },
  emptyText: { color: Colors.textSecondary, marginTop: 16, fontSize: 16 },
  fab: {
    position: "absolute",
    bottom: 90,
    right: 20,
    backgroundColor: Colors.primary,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
});
