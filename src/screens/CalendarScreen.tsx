
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";
import { apiService } from "../services/api";
import { useEmployee } from "../contexts/EmployeeContext";

export default function CalendarScreen({ navigation }: any) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { currentEmployee } = useEmployee();

  useEffect(() => {
    fetchTasksAndEvents();
  }, [selectedDate]);

  const fetchTasksAndEvents = async () => {
    try {
      setIsLoading(true);
      const allTasks = await apiService.getTasks();
      
      // Filter tasks for current employee
      const employeeTasks = allTasks.filter(
        (        task: { assignedTo: any; }) => task.assignedTo === currentEmployee?.id
      );
      
      setTasks(employeeTasks);
      
      // Convert tasks to events for the calendar
      const taskEvents = employeeTasks.map((task: { id: any; title: any; description: any; dueDate: string | number | Date; priority: any; }) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        startTime: new Date(task.dueDate),
        endTime: new Date(new Date(task.dueDate).getTime() + 60 * 60 * 1000), // 1 hour duration
        type: 'task',
        priority: task.priority
      }));
      
      setEvents(taskEvents);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      Alert.alert("Error", "Failed to load calendar events");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTasksAndEvents();
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const navigateToMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);
  };

  const getEventsForDay = (day: number) => {
    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
    return events.filter(event => 
      event.startTime.getDate() === date.getDate() &&
      event.startTime.getMonth() === date.getMonth() &&
      event.startTime.getFullYear() === date.getFullYear()
    );
  };

  const getEventCountForDay = (day: number) => {
    return getEventsForDay(day).length;
  };

  const getDayEvents = (day: number) => {
    return getEventsForDay(day);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return Colors.error;
      case 'medium': return Colors.warning;
      case 'low': return Colors.success;
      default: return Colors.primary;
    }
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(selectedDate);
    const firstDay = getFirstDayOfMonth(selectedDate);
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.calendarDay} />);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const eventCount = getEventCountForDay(day);
      const isToday = new Date().getDate() === day && 
                     new Date().getMonth() === selectedDate.getMonth() && 
                     new Date().getFullYear() === selectedDate.getFullYear();
      
      days.push(
        <TouchableOpacity 
          key={day} 
          style={styles.calendarDay}
          onPress={() => {
            const dayEvents = getDayEvents(day);
            if (dayEvents.length > 0) {
              Alert.alert(
                `Events for ${day}/${selectedDate.getMonth() + 1}`,
                dayEvents.map(event => `• ${event.title} (${formatTime(event.startTime)})`).join('\n')
              );
            }
          }}
        >
          <Text style={[
            styles.dayText,
            isToday && styles.todayText
          ]}>{day}</Text>
          {eventCount > 0 && (
            <View style={styles.eventIndicator}>
              <Text style={styles.eventText}>{eventCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    }
    
    return days;
  };

  const getEventsForSelectedDate = () => {
    const todayEvents = events.filter(event => 
      event.startTime.getDate() === selectedDate.getDate() &&
      event.startTime.getMonth() === selectedDate.getMonth() &&
      event.startTime.getFullYear() === selectedDate.getFullYear()
    );
    
    return todayEvents.sort((a, b) => a.startTime - b.startTime);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={CommonStyles.safeArea}>
        <View style={CommonStyles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={CommonStyles.headerTitle}>Calendar</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Typography.body, { marginTop: 16 }]}>Loading calendar...</Text>
        </View>
        <BottomNav navigation={navigation} currentScreen="Calendar" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      {/* HEADER */}
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Calendar</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* BODY */}
      <ScrollView 
        style={CommonStyles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.calendarHeader}>
          <View style={styles.monthNavigation}>
            <TouchableOpacity 
              onPress={() => navigateToMonth('prev')}
              style={styles.navButton}
            >
              <Icon name="chevron-back" size={24} color={Colors.primary} />
            </TouchableOpacity>
            
            <Text style={Typography.title}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
            
            <TouchableOpacity 
              onPress={() => navigateToMonth('next')}
              style={styles.navButton}
            >
              <Icon name="chevron-forward" size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekDays}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <Text key={day} style={styles.weekDayText}>
                {day}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.calendarGrid}>
          {renderCalendarDays()}
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>
            Events for {selectedDate.toLocaleDateString()}
          </Text>

          {getEventsForSelectedDate().length > 0 ? (
            getEventsForSelectedDate().map((event) => (
              <TouchableOpacity 
                key={event.id} 
                style={styles.eventItem}
                onPress={() => {
                  // Navigate to task details if it's a task
                  if (event.type === 'task') {
                    const task = tasks.find(t => t.id === event.id);
                    if (task) {
                      navigation.navigate("TaskDetails", { task });
                    }
                  }
                }}
              >
                <View style={styles.eventTime}>
                  <Text style={Typography.subtitle}>
                    {formatTime(event.startTime)} - {formatTime(event.endTime)}
                  </Text>
                  <View style={[
                    styles.priorityIndicator, 
                    { backgroundColor: getPriorityColor(event.priority) }
                  ]} />
                </View>
                <Text style={Typography.body}>{event.title}</Text>
                <Text style={Typography.caption}>{event.description}</Text>
                <Text style={Typography.caption}>
                  {event.type === 'task' ? 'Task' : 'Event'}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.noEventsContainer}>
              <Icon name="calendar-outline" size={50} color={Colors.textSecondary} />
              <Text style={styles.noEventsText}>No events scheduled for today</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* BOTTOM NAV */}
      <BottomNav navigation={navigation} currentScreen="Calendar" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  calendarHeader: {
    marginBottom: 20,
  },
  monthNavigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
  },
  weekDays: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  weekDayText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
    width: 40,
    textAlign: "center",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  calendarDay: {
    width: 40,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderRadius: 20,
  },
  dayText: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: "500",
  },
  todayText: {
    color: Colors.primary,
    fontWeight: "bold",
    backgroundColor: Colors.primary + '20',
    padding: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  eventIndicator: {
    position: "absolute",
    bottom: 5,
    backgroundColor: Colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  eventText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  eventItem: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventTime: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  priorityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  noEventsContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  noEventsText: {
    textAlign: "center",
    color: Colors.textSecondary,
    marginTop: 16,
    fontSize: 16,
  },
});