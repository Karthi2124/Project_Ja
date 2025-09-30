import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  FlatList,
  TextInput,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";

export default function EditSubtaskScreen({ navigation, route }) {
  const { subTask, updateSubTask } = route.params || {};

  const [subtask, setSubtask] = useState({
    title: subTask?.title || "Test Sub task",
    machine: subTask?.machine || "Carding Machine",
    dependentStep: subTask?.dependentStep || "Step 1: Preparation",
    description:
      subTask?.description ||
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    document:
      subTask?.document ||
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
  });

  const [attachments, setAttachments] = useState([
    { id: "1", name: "file1.mp4" },
    { id: "2", name: "audio.mp3" },
    { id: "3", name: "document.pdf" },
  ]);

  const removeAttachment = (id) => {
    setAttachments(attachments.filter((item) => item.id !== id));
  };

  const renderAttachment = ({ item }) => (
    <View style={styles.attachmentRow}>
      <Text style={styles.attachmentName}>{item.name}</Text>
      <TouchableOpacity
        onPress={() => removeAttachment(item.id)}
        style={styles.deleteButton}
      >
        <Icon name="close-circle" size={22} color={Colors.error} />
      </TouchableOpacity>
    </View>
  );

  const handleUpdate = () => {
    if (!subtask.machine || !subtask.dependentStep || !subtask.description) {
      Alert.alert("Error", "All fields are required");
      return;
    }
    if (updateSubTask) {
      updateSubTask(subtask);
    }
    Alert.alert("Success", "Subtask updated!");
    navigation.goBack();
  };

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Edit Subtask</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Machine</Text>
          <TextInput
            style={CommonStyles.input}
            value={subtask.machine}
            onChangeText={(text) =>
              setSubtask((prev) => ({ ...prev, machine: text }))
            }
            placeholder="Enter machine"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Dependent step</Text>
          <TextInput
            style={CommonStyles.input}
            value={subtask.dependentStep}
            onChangeText={(text) =>
              setSubtask((prev) => ({ ...prev, dependentStep: text }))
            }
            placeholder="Enter dependent step"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Description</Text>
          <TextInput
            style={[CommonStyles.input, styles.textarea]}
            value={subtask.description}
            onChangeText={(text) =>
              setSubtask((prev) => ({ ...prev, description: text }))
            }
            placeholder="Enter description"
            placeholderTextColor={Colors.textSecondary}
            multiline
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Document to be attached</Text>
          <TextInput
            style={CommonStyles.input}
            value={subtask.document}
            onChangeText={(text) =>
              setSubtask((prev) => ({ ...prev, document: text }))
            }
            placeholder="Enter document name"
            placeholderTextColor={Colors.textSecondary}
          />
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Attachments</Text>
          <View style={styles.attachmentsContainer}>
            <View style={styles.attachmentsHeader}>
              <Text style={styles.attachmentHeaderText}>Document Name</Text>
              <Text style={styles.attachmentHeaderText}>Action</Text>
            </View>
            <FlatList
              data={attachments}
              keyExtractor={(item) => item.id}
              renderItem={renderAttachment}
              scrollEnabled={false}
            />
          </View>
        </View>

        <TouchableOpacity style={CommonStyles.button} onPress={handleUpdate}>
          <Text style={CommonStyles.buttonText}>Update</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  textarea: { 
    height: 100, 
    textAlignVertical: "top" 
  },
  attachmentsContainer: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    overflow: "hidden",
  },
  attachmentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  attachmentHeaderText: { 
    fontSize: 14, 
    fontWeight: "600", 
    color: Colors.textPrimary 
  },
  attachmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  attachmentName: { 
    fontSize: 14, 
    color: Colors.textPrimary 
  },
  deleteButton: { 
    padding: 4 
  },
});