// MachineStatusScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../globalStyles";
import BottomNav from "../components/BottomNav";
import { apiService } from "../services/api";
import { useEmployee } from "../contexts/EmployeeContext";

export default function MachineStatusScreen({ navigation }: any) {
  const [machines, setMachines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { currentEmployee } = useEmployee();

  useEffect(() => {
    fetchMachineStatus();
  }, []);

  const fetchMachineStatus = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getMachines();
      setMachines(data);
    } catch (error) {
      console.error("Error fetching machine status:", error);
    } finally {
      setIsLoading(false);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Operational": return "checkmark-circle";
      case "Maintenance": return "construct";
      case "Down": return "alert-circle";
      case "Idle": return "time";
      default: return "help-circle";
    }
  };

  const renderMachineCard = (machine: any) => (
    <TouchableOpacity
      key={machine.id}
      style={styles.machineCard}
      onPress={() => navigation.navigate("MachineDetails", { machine })}
      activeOpacity={0.7}
    >
      <View style={styles.machineHeader}>
        <Text style={styles.machineName}>{machine.name}</Text>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(machine.status) }]}>
          <Icon name={getStatusIcon(machine.status)} size={16} color="#fff" />
          <Text style={styles.statusText}>{machine.status}</Text>
        </View>
      </View>
      
      <View style={styles.machineDetails}>
        <View style={styles.detailRow}>
          <Icon name="speedometer-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText}>Efficiency: {machine.efficiency}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Icon name="time-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText}>Uptime: {machine.uptime}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Icon name="alert-circle-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.detailText}>Issues: {machine.issues}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={CommonStyles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={CommonStyles.headerTitle}>Machine Status</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 16 }]}>Loading machine status...</Text>
        </View>
        <BottomNav navigation={navigation} currentScreen="MachineStatus" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Machine Status</Text>
        <TouchableOpacity onPress={fetchMachineStatus}>
          <Icon name="refresh" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={styles.statsOverview}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{machines.filter(m => m.status === "Operational").length}</Text>
            <Text style={styles.statLabel}>Operational</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{machines.filter(m => m.status === "Maintenance").length}</Text>
            <Text style={styles.statLabel}>Maintenance</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{machines.filter(m => m.status === "Down").length}</Text>
            <Text style={styles.statLabel}>Down</Text>
          </View>
        </View>

        <View style={styles.machinesList}>
          {machines.map(machine => renderMachineCard(machine))}
        </View>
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
  statsOverview: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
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
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  machinesList: {
    marginBottom: 20,
  },
  machineCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  machineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  machineName: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
    marginLeft: 4,
  },
  machineDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
});