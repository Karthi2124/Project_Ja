// ReportsScreen.tsx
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

export default function ReportsScreen({ navigation }: any) {
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [reportsData, setReportsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { currentEmployee } = useEmployee();

  useEffect(() => {
    fetchReportsData();
  }, [selectedPeriod]);

  const fetchReportsData = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getReports(selectedPeriod, currentEmployee.id);
      setReportsData(data[0]); // Assuming we get an array and take the first item
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStatCard = (title: string, value: string, icon: string, color: string) => (
    <View style={styles.statCard}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={CommonStyles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={CommonStyles.headerTitle}>Reports</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 16 }]}>Loading reports...</Text>
        </View>
        <BottomNav navigation={navigation} currentScreen="Reports" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Reports</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={styles.periodSelector}>
          {[
            { id: "week", label: "This Week" },
            { id: "month", label: "This Month" },
            { id: "quarter", label: "This Quarter" },
          ].map((period) => (
            <TouchableOpacity
              key={period.id}
              onPress={() => setSelectedPeriod(period.id)}
              style={[
                styles.periodButton,
                selectedPeriod === period.id && styles.activePeriodButton,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period.id && styles.activePeriodButtonText,
                ]}
              >
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statsContainer}>
          {renderStatCard(
            "Tasks Completed",
            reportsData?.completedTasks?.toString() || "0",
            "checkmark-done-circle",
            Colors.success
          )}
          {renderStatCard(
            "Ongoing Tasks",
            reportsData?.ongoingTasks?.toString() || "0",
            "time",
            Colors.accent
          )}
          {renderStatCard(
            "Tasks Due",
            reportsData?.dueTasks?.toString() || "0",
            "calendar",
            Colors.warning
          )}
          {renderStatCard(
            "Productivity",
            `${reportsData?.productivity || 0}%`,
            "trending-up",
            Colors.primary
          )}
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Task Completion Rate</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chart}>
              <View
                style={[
                  styles.chartFill,
                  { width: `${reportsData?.completionRate || 0}%` },
                ]}
              />
            </View>
            <Text style={styles.chartText}>
              {reportsData?.completionRate || 0}% Complete
            </Text>
          </View>
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Performance Overview</Text>
          <View style={styles.performanceItem}>
            <Text style={styles.performanceLabel}>Average Completion Time</Text>
            <Text style={styles.performanceValue}>
              {reportsData?.avgCompletionTime || "0"} days
            </Text>
          </View>
          <View style={styles.performanceItem}>
            <Text style={styles.performanceLabel}>On-Time Completion</Text>
            <Text style={styles.performanceValue}>
              {reportsData?.onTimeCompletion || "0"}%
            </Text>
          </View>
          <View style={styles.performanceItem}>
            <Text style={styles.performanceLabel}>Quality Rating</Text>
            <Text style={styles.performanceValue}>
              {reportsData?.qualityRating || "0"}/5
            </Text>
          </View>
        </View>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Reports" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  periodSelector: {
    flexDirection: "row",
    marginBottom: 20,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activePeriodButton: {
    backgroundColor: Colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  activePeriodButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    width: "48%",
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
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
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  chartContainer: {
    marginTop: 8,
  },
  chart: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  chartFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  chartText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
  },
  performanceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  performanceLabel: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
});