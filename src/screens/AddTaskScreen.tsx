// src/screens/AddTaskScreen.tsx
import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Icon from "react-native-vector-icons/Ionicons";
import DocumentPicker from "react-native-document-picker";
import { Colors } from "../styles";
import { TaskContext } from "../contexts/TaskContext";
import { useEmployee } from "../contexts/EmployeeContext";
import { apiService } from "../services/api";

// 🔹 Dropdown options
const OPTIONS: Record<string, string[]> = {
  category: ["Electrical", "Mechanical"],
  subCategory: ["Wiring", "Motor"],
  taskClass: ["A", "B"], // keep frontend consistent
  machine: ["Machine 1", "Machine 2"],
  priority: ["High", "Medium", "Low"],
};

export default function AddTaskScreen({ navigation }: any) {
  const { addTask } = useContext(TaskContext);
  const { currentEmployee } = useEmployee();

  const [form, setForm] = useState({
    category: "",
    subCategory: "",
    taskClass: "",
    machine: "",
    priority: "",
    dueDate: null as Date | null,
    notes: "",
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [subTasks, setSubTasks] = useState<any[]>([]);
  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<keyof typeof OPTIONS | null>(null);

  // ✅ Document picker
  const pickDocument = async () => {
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf, DocumentPicker.types.images],
      });
      setDoc(res[0]);
    } catch (err: any) {
      if (!DocumentPicker.isCancel(err)) {
        console.error("Document picker error:", err);
      }
    }
  };

  // ✅ Add local subtask
  const addSubTask = () => {
    const newTask = {
      id: subTasks.length + 1,
      title: `Subtask ${subTasks.length + 1}`,
      description: "Example subtask description",
    };
    setSubTasks([...subTasks, newTask]);
  };

  // ✅ Save Task
  const handleSubmit = async () => {
    const { category, subCategory, taskClass, machine, priority, dueDate, notes } = form;

    if (!category || !subCategory || !taskClass || !machine || !priority) {
      Alert.alert("Validation Error", "Please fill all required fields");
      return;
    }

    if (!currentEmployee?.empId) {
      Alert.alert("Error", "No logged-in employee found");
      return;
    }

    setLoading(true);
    try {
      const newTask = await apiService.createTask({
        title: category,
        description: notes || `${category} - ${subCategory}`,
        category,
        subCategory,
        class: taskClass, // 🔹 map correctly for backend schema
        machine,
        priority,
        dueDate,
        notes,
        assignedTo: currentEmployee.empId,
        status: "Assigned",
        subTasks,
        document: doc ? { name: doc.name, type: doc.type, uri: doc.uri } : null,
      });

      addTask(newTask);
      Alert.alert("Success", "Task created successfully!");
      navigation.goBack();
    } catch (err) {
      console.error("❌ Task save error:", err);
      Alert.alert("Error", "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FlatList
        style={styles.container}
        data={subTasks}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        renderItem={({ item }) => (
          <View style={styles.subTaskCard}>
            <View>
              <Text style={styles.subTaskTitle}>{item.title}</Text>
              <Text style={styles.subTaskDesc}>{item.description}</Text>
            </View>
            <Icon name="open-outline" size={20} color={Colors.primary} />
          </View>
        )}
        ListHeaderComponent={
          <View>
            <Text style={styles.header}>Add Task</Text>

            {/* 🔹 Dynamic dropdowns */}
            {Object.keys(OPTIONS).map((fieldKey) => (
              <TouchableOpacity
                key={fieldKey}
                style={styles.inputWrapper}
                onPress={() => {
                  setModalType(fieldKey as keyof typeof OPTIONS);
                  setModalVisible(true);
                }}
              >
                <Text style={styles.inputLabel}>
                  {fieldKey === "taskClass" ? "Class" : fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)} *
                </Text>
                <Text style={styles.inputText}>
                  {form[fieldKey as keyof typeof form] ||
                    `Select ${fieldKey === "taskClass" ? "Class" : fieldKey}`}
                </Text>
              </TouchableOpacity>
            ))}

            {/* 🔹 Due Date */}
            <TouchableOpacity style={styles.inputWrapper} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.inputLabel}>Due Date *</Text>
              <Text style={styles.inputText}>
                {form.dueDate ? form.dueDate.toDateString() : "Select Due Date"}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={form.dueDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) setForm({ ...form, dueDate: selectedDate });
                }}
              />
            )}

            {/* 🔹 Sub Tasks */}
            <View style={styles.subTaskHeader}>
              <Text style={styles.label}>Sub Tasks</Text>
              <TouchableOpacity style={styles.addButton} onPress={addSubTask}>
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {/* 🔹 Document Picker */}
            <Text style={styles.label}>Attach Document</Text>
            <TouchableOpacity style={styles.docPicker} onPress={pickDocument}>
              <Text>{doc ? doc.name : "Choose Document"}</Text>
            </TouchableOpacity>

            {/* 🔹 Notes */}
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Write something..."
              value={form.notes}
              onChangeText={(text) => setForm({ ...form, notes: text })}
              multiline
            />

            {/* 🔹 Submit */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Create Task</Text>}
            </TouchableOpacity>
          </View>
        }
        ListFooterComponent={<View style={{ height: 60 }} />}
      />

      {/* 🔹 Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <FlatList
              data={modalType ? OPTIONS[modalType] : []}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    if (modalType) {
                      const key = modalType; // already matches form
                      setForm({ ...form, [key]: item });
                    }
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F4F7", padding: 16 },
  header: { fontSize: 20, fontWeight: "700", marginBottom: 20, color: "#000" },
  inputWrapper: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  inputLabel: { fontSize: 14, fontWeight: "500", color: "#444" },
  inputText: { fontSize: 16, marginTop: 4, color: "#000" },
  label: { fontSize: 16, fontWeight: "500", marginVertical: 8 },
  subTaskHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  addButton: { backgroundColor: "#1E3A8A", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  addButtonText: { color: "#fff", fontWeight: "600" },
  subTaskCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 6,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  subTaskTitle: { fontSize: 14, fontWeight: "600" },
  subTaskDesc: { fontSize: 12, color: "#666", marginTop: 4 },
  docPicker: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  textArea: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 6,
    minHeight: 80,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  submitButton: { backgroundColor: "#1E3A8A", padding: 16, borderRadius: 8, marginTop: 20, alignItems: "center" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: 16, maxHeight: "50%" },
  modalItem: { paddingVertical: 12 },
  modalText: { fontSize: 16 },
  modalClose: { marginTop: 12, alignItems: "center" },
  modalCloseText: { color: Colors.primary, fontWeight: "600" },
});
