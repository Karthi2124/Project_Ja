// MachineDetailsScreen.tsx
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
import { Colors, CommonStyles, Typography } from "../globalStyles";
import BottomNav from "../components/BottomNav";
import { apiService } from "../services/api";

export default function MachineDetailsScreen({ navigation, route }: any) {
  const { machine } = route.params;
  const [machineDetails, setMachineDetails] = useState(machine);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [maintenanceHistory, setMaintenanceHistory] = useState([]);

  useEffect(() => {
    fetchMachineDetails();
    fetchMachineTasks();
    fetchMaintenanceHistory();
  }, [machine]);

  const fetchMachineDetails = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getMachine(machine.id);
      setMachineDetails(data);
    } catch (error) {
      console.error("Error fetching machine details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMachineTasks = async () => {
    try {
      const allTasks = await apiService.getTasks();
      const machineTasks = allTasks.filter(task => task.machineId === machine.id);
      setTasks(machineTasks);
    } catch (error) {
      console.error("Error fetching machine tasks:", error);
    }
  };

  const fetchMaintenanceHistory = async () => {
    try {
      // This would require a new API endpoint for maintenance history
      // For now, we'll use mock data
      const mockHistory = [
        { id: "1", date: "2024-07-20", type: "Routine Maintenance", technician: "John Doe" },
        { id: "2", date: "2024-07-15", type: "Repair", technician: "Jane Smith" },
        { id: "3", date: "2024-07-10", type: "Inspection", technician: "Mike Johnson" },
      ];
      setMaintenanceHistory(mockHistory);
    } catch (error) {
      console.error("Error fetching maintenance history:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Operational": return Colors.success;
      case "Maintenance": return Colors.warning;
      case "Down": return Colors.error;
      case "Idle": return Colors.textSecondary;
      default: return Colors.textSecondary;
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={CommonStyles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={CommonStyles.headerTitle}>Machine Details</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 16 }]}>Loading machine details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Machine Details</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.card}>
          <View style={styles.machineHeader}>
            <Text style={Typography.title}>{machineDetails.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(machineDetails.status) }]}>
              <Text style={styles.statusText}>{machineDetails.status}</Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Icon name="speedometer-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.detailLabel}>Efficiency</Text>
              <Text style={styles.detailValue}>{machineDetails.efficiency}</Text>
            </View>

            <View style={styles.detailItem}>
              <Icon name="time-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.detailLabel}>Uptime</Text>
              <Text style={styles.detailValue}>{machineDetails.uptime}</Text>
            </View>

            <View style={styles.detailItem}>
              <Icon name="alert-circle-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.detailLabel}>Issues</Text>
              <Text style={styles.detailValue}>{machineDetails.issues}</Text>
            </View>

            <View style={styles.detailItem}>
              <Icon name="calendar-outline" size={20} color={Colors.textSecondary} />
              <Text style={styles.detailLabel}>Last Maintenance</Text>
              <Text style={styles.detailValue}>2024-07-20</Text>
            </View>
          </View>
        </View>

        {tasks.length > 0 && (
          <View style={CommonStyles.section}>
            <Text style={CommonStyles.label}>Current Tasks</Text>
            {tasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                style={styles.taskItem}
                onPress={() => navigation.navigate("TaskDetails", { task })}
              >
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.taskStatus}>{task.status}</Text>
                <Text style={styles.taskDueDate}>
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Maintenance History</Text>
          {maintenanceHistory.map((record) => (
            <View key={record.id} style={styles.maintenanceItem}>
              <View style={styles.maintenanceHeader}>
                <Text style={styles.maintenanceDate}>{record.date}</Text>
                <Text style={styles.maintenanceType}>{record.type}</Text>
              </View>
              <Text style={styles.maintenanceTechnician}>
                Technician: {record.technician}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity 
          style={CommonStyles.button}
          onPress={() => navigation.navigate("AddTask", { machineId: machine.id })}
        >
          <Icon name="add" size={20} color="#fff" />
          <Text style={[CommonStyles.buttonText, { marginLeft: 8 }]}>Create Task for this Machine</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="MachineStatus" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  machineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailItem: {
    width: "48%",
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginTop: 4,
  },
  taskItem: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  taskStatus: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  taskDueDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  maintenanceItem: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  maintenanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  maintenanceDate: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  maintenanceType: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  maintenanceTechnician: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});