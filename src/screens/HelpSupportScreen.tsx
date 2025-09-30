// HelpSupportScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { Colors, CommonStyles, Typography } from "../styles";
import BottomNav from "../components/BottomNav";

export default function HelpSupportScreen({ navigation }: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleContactSubmit = async () => {
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    
    try {
      // This would require a new API endpoint to submit contact form
      // For now, we'll simulate the process
      setTimeout(() => {
        Alert.alert("Success", "Your message has been sent. We'll get back to you soon.");
        setIsLoading(false);
        setContactForm({ name: "", email: "", subject: "", message: "" });
      }, 1000);
    } catch (error) {
      console.error("Error submitting contact form:", error);
      Alert.alert("Error", "Failed to send message");
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setContactForm({ ...contactForm, [field]: value });
  };

  const openExternalLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
  };

  const faqItems = [
    {
      question: "How do I create a new task?",
      answer: "Go to the Tasks screen and tap the + button to create a new task."
    },
    {
      question: "How do I update my profile information?",
      answer: "Go to the Profile screen and tap on Edit Profile to update your information."
    },
    {
      question: "What should I do if I forget my password?",
      answer: "Contact your system administrator to reset your password."
    },
    {
      question: "How do I check machine status?",
      answer: "Go to the Machine Status screen to view all machines and their current status."
    }
  ];

  return (
    <SafeAreaView style={CommonStyles.safeArea}>
      <View style={CommonStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={CommonStyles.headerTitle}>Help & Support</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={CommonStyles.container}>
        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Frequently Asked Questions</Text>
          {faqItems.map((faq, index) => (
            <View key={index} style={styles.faqItem}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Text style={styles.faqAnswer}>{faq.answer}</Text>
            </View>
          ))}
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Contact Support</Text>
          <TextInput
            style={CommonStyles.input}
            value={contactForm.name}
            onChangeText={(value) => handleChange("name", value)}
            placeholder="Your Name"
            placeholderTextColor={Colors.textSecondary}
          />
          <TextInput
            style={CommonStyles.input}
            value={contactForm.email}
            onChangeText={(value) => handleChange("email", value)}
            placeholder="Your Email"
            placeholderTextColor={Colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={CommonStyles.input}
            value={contactForm.subject}
            onChangeText={(value) => handleChange("subject", value)}
            placeholder="Subject"
            placeholderTextColor={Colors.textSecondary}
          />
          <TextInput
            style={[CommonStyles.input, styles.messageInput]}
            value={contactForm.message}
            onChangeText={(value) => handleChange("message", value)}
            placeholder="Your Message"
            placeholderTextColor={Colors.textSecondary}
            multiline
            numberOfLines={4}
          />
          
          <TouchableOpacity 
            style={[CommonStyles.button, isLoading && styles.buttonDisabled]}
            onPress={handleContactSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={CommonStyles.buttonText}>Send Message</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={CommonStyles.section}>
          <Text style={CommonStyles.label}>Quick Links</Text>
          <TouchableOpacity 
            style={styles.linkItem}
            onPress={() => openExternalLink("https://jayjaymills.com/terms")}
          >
            <Icon name="document-text-outline" size={20} color={Colors.primary} />
            <Text style={styles.linkText}>Terms & Conditions</Text>
            <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.linkItem}
            onPress={() => openExternalLink("https://jayjaymills.com/privacy")}
          >
            <Icon name="shield-checkmark-outline" size={20} color={Colors.primary} />
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.linkItem}
            onPress={() => openExternalLink("tel:+911234567890")}
          >
            <Icon name="call-outline" size={20} color={Colors.primary} />
            <Text style={styles.linkText}>Call Support: +91 1234567890</Text>
            <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.linkItem}
            onPress={() => openExternalLink("mailto:support@jayjaymills.com")}
          >
            <Icon name="mail-outline" size={20} color={Colors.primary} />
            <Text style={styles.linkText}>Email: support@jayjaymills.com</Text>
            <Icon name="chevron-forward" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav navigation={navigation} currentScreen="Settings" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  buttonDisabled: {
    opacity: 0.7,
  },
  faqItem: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  messageInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    marginLeft: 12,
  },
});