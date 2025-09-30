/* eslint-disable no-unused-vars */
// BottomNav.jsx - Improved with better styling and dynamic behavior
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles } from "../styles";

const BottomNav = ({ navigation, currentScreen }) => {
  const navItems = [
    { name: "Dashboard", icon: "home-outline", activeIcon: "home", label: "Home" },
    { name: "Tasks", icon: "list-outline", activeIcon: "list", label: "Tasks" },
    { name: "Calendar", icon: "calendar-outline", activeIcon: "calendar", label: "Calendar" },
    { name: "Profile", icon: "person-outline", activeIcon: "person", label: "Profile" },
  ];

  return (
    <View style={styles.bottomNav}>
      {navItems.map((item) => {
        const isActive = currentScreen === item.name;
        return (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            onPress={() => navigation.navigate(item.name)}
            activeOpacity={0.7}
          >
            <Icon
              name={isActive ? item.activeIcon : item.icon}
              size={24}
              color={isActive ? Colors.primary : Colors.textSecondary}
            />
            <Text
              style={[
                styles.navText,
                isActive && styles.navTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 80,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  navItem: {
    alignItems: "center",
    padding: 8,
    borderRadius: 12,
    width: 70,
  },
  navText: {
    fontSize: 12,
    marginTop: 4,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  navTextActive: {
    color: Colors.primary,
    fontWeight: "600",
  },
});

export default BottomNav;