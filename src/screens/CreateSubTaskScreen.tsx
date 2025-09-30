/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles,  } from "../styles";
import BottomNav from "../components/BottomNav";
import { apiService } from "../services/api";
import { useEmployee } from "../contexts/EmployeeContext";

const CreateSubTaskScreen = ({ navigation, route }: any) => {
  const { taskId } = route.params || {};
  const [machines, setMachines] = useState<any[]>([]);
  const [dependentSteps, setDependentSteps] = useState<any[]>([]);
  const [selectedMachine, setSelectedMachine] = useState<string>("");
  const [selectedDependentStep, setSelectedDependentStep] = useState<string>("");
  const [description, setDescription] = useState("");
  const [document, setDocument] = useState("");
  const [attachments, setAttachments] = useState<any[]>([]);
  const [showMachinePicker, setShowMachinePicker] = useState(false);
  const [showStepPicker, setShowStepPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { currentEmployee } = useEmployee();

  useEffect(() => {
    fetchMachines();
    fetchDependentSteps();
  }, []);

  const fetchMachines = async () => {
    try {
      const data = await apiService.getMachines();
      setMachines(data);
    } catch (error) {
      console.error("Error fetching machines:", error);
      Alert.alert("Error", "Failed to load machines");
    }
  };

  const fetchDependentSteps = async () => {
    // Static mock steps for now
    const steps = [
      { id: "1", name: "Step 1: Preparation" },
      { id: "2", name: "Step 2: Setup" },
      { id: "3", name: "Step 3: Execution" },
      { id: "4", name: "Step 4: Verification" },
      { id: "5", name: "Step 5: Completion" },
    ];
    setDependentSteps(steps);
  };

  const handleAddAttachment = () => {
    if (document.trim()) {
      setAttachments([...attachments, { id: Date.now().toString(), name: document }]);
      setDocument("");
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const getMachineName = (id: string) => {
    const machine = machines.find(m => m.id === id);
    return machine ? machine.name : "Select Machine";
  };

  const getStepName = (id: string) => {
    const step = dependentSteps.find(s => s.id === id);
    return step ? step.name : "Select Dependent Step";
  };

  const renderPickerModal = (
    title: string,
    items: any[],
    selectedValue: string,
    onSelect: (id: string) => void,
    visible: boolean,
    setVisible: (val: boolean) => void
  ) => (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          <FlatList
            data={items}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  selectedValue === item.id && styles.selectedModalItem
                ]}
                onPress={() => {
                  onSelect(item.id);
                  setVisible(false);
                }}
              >
                <Text style={styles.modalItemText}>{item.name}</Text>
                {selectedValue === item.id && <Icon name="checkmark" size={20} color={Colors.primary} />}
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.modalCloseButton} onPress={() => setVisible(false)}>
            <Text style={styles.modalCloseText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const handleSaveSubTask = async () => {
    if (!selectedMachine) return Alert.alert("Error", "Please select a machine");
    if (!description.trim()) return Alert.alert("Error", "Please enter a description");

    setIsLoading(true);
    try {
      const subTaskData = {
        title: `Subtask for ${getMachineName(selectedMachine)}`,
        description,
        machineId: selectedMachine,
        dependentStep: selectedDependentStep,
        attachments,
        status: "Pending",
        createdAt: new Date().toISOString(),
        createdBy: currentEmployee?.id,
      };

      const response = await apiService.createSubTask(taskId, subTaskData);

      if (response.id) {
        Alert.alert("Success", "Subtask created successfully");
        navigation.goBack();
      } else {
        Alert.alert("Error", "Failed to create subtask");
      }
    } catch (error) {
      console.error("Error creating subtask:", error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const renderAttachment = ({ item }: any) => (
    <View style={styles.attachmentItem}>
      <Text style={styles.attachmentText} numberOfLines={1}>{item.name}</Text>
      <TouchableOpacity onPress={() => removeAttachment(item.id)} style={styles.removeAttachmentButton}>
        <Icon name="close-circle" size={20} color={Colors.error} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Add Subtask</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Machine *</Text>
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowMachinePicker(true)}>
            <Text style={[styles.pickerButtonText, !selectedMachine && { color: Colors.textSecondary }]}>
              {getMachineName(selectedMachine)}
            </Text>
            <Icon name="chevron-down" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {renderPickerModal("Select Machine", machines, selectedMachine, setSelectedMachine, showMachinePicker, setShowMachinePicker)}

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Dependent Step</Text>
          <TouchableOpacity style={styles.pickerButton} onPress={() => setShowStepPicker(true)}>
            <Text style={[styles.pickerButtonText, !selectedDependentStep && { color: Colors.textSecondary }]}>
              {getStepName(selectedDependentStep)}
            </Text>
            <Icon name="chevron-down" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {renderPickerModal("Select Dependent Step", dependentSteps, selectedDependentStep, setSelectedDependentStep, showStepPicker, setShowStepPicker)}

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Description *</Text>
          <TextInput
            style={[styles.textInput, styles.descriptionInput]}
            value={description}
            onChangeText={setDescription}
            placeholder="Enter subtask description"
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Document to be attached</Text>
          <View style={styles.documentInputContainer}>
            <TextInput
              style={[styles.textInput, styles.documentInput]}
              value={document}
              onChangeText={setDocument}
              placeholder="Enter document name or description"
              placeholderTextColor={Colors.textSecondary}
            />
            <TouchableOpacity style={styles.addButton} onPress={handleAddAttachment} disabled={!document.trim()}>
              <Icon name="add" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {attachments.length > 0 && (
          <View style={CommonStyles.section}>
            <Text style={CommonStyles.label}>Attachments</Text>
            <FlatList data={attachments} keyExtractor={item => item.id} renderItem={renderAttachment} scrollEnabled={false} />
          </View>
        )}

        <TouchableOpacity style={[CommonStyles.button, isLoading && styles.buttonDisabled]} onPress={handleSaveSubTask} disabled={isLoading || !selectedMachine || !description.trim()}>
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={CommonStyles.buttonText}>Save Subtask</Text>}
        </TouchableOpacity>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Tasks" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  pickerButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 16, backgroundColor: Colors.surface },
  pickerButtonText: { fontSize: 16, color: Colors.textPrimary },
  textInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, padding: 16, backgroundColor: Colors.surface, fontSize: 16, color: Colors.textPrimary },
  descriptionInput: { minHeight: 100, textAlignVertical: "top" },
  documentInputContainer: { flexDirection: "row", alignItems: "center" },
  documentInput: { flex: 1, marginRight: 8 },
  addButton: { backgroundColor: Colors.primary, width: 50, height: 50, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  attachmentItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: Colors.lightGray, borderRadius: 8, padding: 12, marginBottom: 8 },
  attachmentText: { flex: 1, fontSize: 14, color: Colors.textPrimary, marginRight: 8 },
  removeAttachmentButton: { padding: 4 },
  modalContainer: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: "80%", padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: Colors.textPrimary, marginBottom: 16, textAlign: "center" },
  modalItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 16, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  selectedModalItem: { backgroundColor: Colors.lightGray },
  modalItemText: { fontSize: 16, color: Colors.textPrimary },
  modalCloseButton: { padding: 16, alignItems: "center", marginTop: 8 },
  modalCloseText: { color: Colors.primary, fontSize: 16, fontWeight: "600" },
  buttonDisabled: { opacity: 0.7 },
});

export default CreateSubTaskScreen;
