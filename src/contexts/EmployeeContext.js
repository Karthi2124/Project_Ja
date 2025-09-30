// contexts/EmployeeContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create the context
const EmployeeContext = createContext();

// Create a custom hook for using the context
export const useEmployee = () => {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployee must be used within an EmployeeProvider');
  }
  return context;
};

// Create the provider component
export const EmployeeProvider = ({ children }) => {
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEmployeeData();
  }, []);

  const loadEmployeeData = async () => {
    try {
      const employeeData = await AsyncStorage.getItem('currentEmployee');
      if (employeeData) {
        setCurrentEmployee(JSON.parse(employeeData));
      }
    } catch (error) {
      console.error('Error loading employee data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loginEmployee = async (employeeData) => {
    try {
      setCurrentEmployee(employeeData);
      await AsyncStorage.setItem('currentEmployee', JSON.stringify(employeeData));
    } catch (error) {
      console.error('Error saving employee data:', error);
    }
  };

  const logoutEmployee = async () => {
    try {
      setCurrentEmployee(null);
      await AsyncStorage.removeItem('currentEmployee');
    } catch (error) {
      console.error('Error removing employee data:', error);
    }
  };

  const value = {
    currentEmployee,
    isLoading,
    loginEmployee,
    logoutEmployee
  };

  return (
    <EmployeeContext.Provider value={value}>
      {children}
    </EmployeeContext.Provider>
  );
};

// Export the context itself as default
export default EmployeeContext;