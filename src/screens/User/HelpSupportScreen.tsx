import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import apiClient from '../../api/client';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface ContactMethod {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  action: () => void;
}

const HelpSupportScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { translations } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState('general');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const styles = createStyles(colors);

  const faqCategories = [
    { id: 'all', title: 'All' },
    { id: 'orders', title: 'Orders' },
    { id: 'payments', title: 'Payments' },
    { id: 'shipping', title: 'Shipping' },
    { id: 'returns', title: 'Returns' },
    { id: 'account', title: 'Account' },
  ];

  const faqData: FAQItem[] = [
    {
      id: '1',
      question: 'How can I track my order?',
      answer: 'You can track your order by going to "My Orders" section in your profile. Each order will show its current status and tracking information if available.',
      category: 'orders'
    },
    {
      id: '2',
      question: 'What payment methods do you accept?',
      answer: 'We accept credit/debit cards (Visa, Mastercard), mobile banking (bKash, Nagad, Rocket), and bank transfers. You can manage your payment methods in the app.',
      category: 'payments'
    },
    {
      id: '3',
      question: 'How long does shipping take?',
      answer: 'Standard shipping takes 3-5 business days within major cities and 5-7 business days for other areas. Express shipping is available for faster delivery.',
      category: 'shipping'
    },
    {
      id: '4',
      question: 'Can I return or exchange items?',
      answer: 'Yes, you can return items within 7 days of delivery. Items must be in original condition with tags attached. Some items like underwear and electronics may have different return policies.',
      category: 'returns'
    },
    {
      id: '5',
      question: 'How do I change my password?',
      answer: 'Go to your profile, select "Change Password", enter your current password and new password. You\'ll receive a confirmation email once changed.',
      category: 'account'
    },
    {
      id: '6',
      question: 'Why was my payment declined?',
      answer: 'Payment can be declined due to insufficient funds, incorrect card details, or bank security measures. Please check your payment information and try again.',
      category: 'payments'
    },
    {
      id: '7',
      question: 'Can I change my delivery address?',
      answer: 'You can change the delivery address before the order is processed. Once shipped, you can contact customer support to coordinate with the delivery team.',
      category: 'shipping'
    },
    {
      id: '8',
      question: 'How do I cancel my order?',
      answer: 'Orders can be cancelled within 1 hour of placement if not yet processed. Go to "My Orders" and select "Cancel Order". Refunds will be processed within 5-7 business days.',
      category: 'orders'
    }
  ];

  const contactMethods: ContactMethod[] = [
    {
      id: 'phone',
      title: 'Call Us',
      subtitle: '+880 1234-567890',
      icon: 'call',
      action: () => Linking.openURL('tel:+8801234567890')
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: 'Chat with us on WhatsApp',
      icon: 'logo-whatsapp',
      action: () => Linking.openURL('https://wa.me/8801234567890')
    },
    {
      id: 'email',
      title: 'Email Support',
      subtitle: 'support@ecommerce.com',
      icon: 'mail',
      action: () => Linking.openURL('mailto:support@ecommerce.com')
    },
    {
      id: 'live-chat',
      title: 'Live Chat',
      subtitle: 'Chat with our support team',
      icon: 'chatbubbles',
      action: () => Alert.alert('Live Chat', 'Live chat feature will be available soon!')
    }
  ];

  const feedbackTypes = [
    { id: 'general', title: 'General Feedback' },
    { id: 'bug', title: 'Report a Bug' },
    { id: 'feature', title: 'Feature Request' },
    { id: 'complaint', title: 'Complaint' },
    { id: 'compliment', title: 'Compliment' }
  ];

  const filteredFAQs = faqData.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const submitFeedback = async () => {
    if (!feedbackSubject.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return;
    }
    
    if (!feedbackText.trim()) {
      Alert.alert('Error', 'Please enter your feedback');
      return;
    }

    try {
      setSubmittingFeedback(true);
      await apiClient.post('/users/support', {
        subject: feedbackSubject.trim(),
        message: feedbackText.trim(),
        type: feedbackType,
        priority: 'MEDIUM'
      });
      
      setFeedbackModalVisible(false);
      setFeedbackSubject('');
      setFeedbackText('');
      setFeedbackType('general');
      
      Alert.alert('Thank You!', 'Your support ticket has been submitted successfully. We will get back to you soon!');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      Alert.alert('Error', 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const renderFAQCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryChip,
        selectedCategory === item.id && styles.selectedCategoryChip
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Text style={[
        styles.categoryChipText,
        selectedCategory === item.id && styles.selectedCategoryChipText
      ]}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  const renderFAQItem = ({ item }: { item: FAQItem }) => (
    <TouchableOpacity
      style={styles.faqItem}
      onPress={() => setExpandedFAQ(expandedFAQ === item.id ? null : item.id)}
    >
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{item.question}</Text>
        <Ionicons 
          name={expandedFAQ === item.id ? 'chevron-up' : 'chevron-down'} 
          size={20} 
          color={colors.mutedForeground} 
        />
      </View>
      {expandedFAQ === item.id && (
        <Text style={styles.faqAnswer}>{item.answer}</Text>
      )}
    </TouchableOpacity>
  );

  const renderContactMethod = ({ item }: { item: ContactMethod }) => (
    <TouchableOpacity style={styles.contactMethod} onPress={item.action}>
      <View style={styles.contactIconContainer}>
        <Ionicons name={item.icon as any} size={24} color={colors.primary} />
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactTitle}>{item.title}</Text>
        <Text style={styles.contactSubtitle}>{item.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <TouchableOpacity
          style={styles.feedbackButton}
          onPress={() => setFeedbackModalVisible(true)}
        >
          <Ionicons name="chatbubble-ellipses" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="headset" size={32} color={colors.primary} />
              <Text style={styles.quickActionText}>Live Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="document-text" size={32} color={colors.primary} />
              <Text style={styles.quickActionText}>User Guide</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="shield-checkmark" size={32} color={colors.primary} />
              <Text style={styles.quickActionText}>Safety Tips</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <View style={styles.contactMethods}>
            {contactMethods.map(item => (
              <View key={item.id}>
                {renderContactMethod({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          
          {/* Search */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={16} color={colors.mutedForeground} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search FAQs..."
              placeholderTextColor={colors.mutedForeground}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Categories */}
          <FlatList
            data={faqCategories}
            renderItem={renderFAQCategory}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesList}
            contentContainerStyle={styles.categoriesContainer}
          />

          {/* FAQ Items */}
          <View style={styles.faqContainer}>
            {filteredFAQs.map(item => (
              <View key={item.id}>
                {renderFAQItem({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          <View style={styles.appInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValue}>December 2024</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Customer Support</Text>
              <Text style={styles.infoValue}>24/7 Available</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Feedback Modal */}
      <Modal
        visible={feedbackModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setFeedbackModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Send Feedback</Text>
            <TouchableOpacity 
              onPress={submitFeedback}
              disabled={submittingFeedback}
            >
              <Text style={[styles.saveText, { opacity: submittingFeedback ? 0.5 : 1 }]}>
                {submittingFeedback ? 'Sending...' : 'Send'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Feedback Type</Text>
              <View style={styles.typeSelector}>
                {feedbackTypes.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.typeOption,
                      feedbackType === type.id && styles.selectedTypeOption
                    ]}
                    onPress={() => setFeedbackType(type.id)}
                  >
                    <Text style={[
                      styles.typeOptionText,
                      feedbackType === type.id && styles.selectedTypeOptionText
                    ]}>
                      {type.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Subject *</Text>
              <TextInput
                style={styles.input}
                value={feedbackSubject}
                onChangeText={setFeedbackSubject}
                placeholder="Enter subject"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Your Message *</Text>
              <TextInput
                style={styles.textArea}
                value={feedbackText}
                onChangeText={setFeedbackText}
                placeholder="Describe your issue or feedback in detail..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
  },
  feedbackButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.foreground,
    marginTop: 8,
    textAlign: 'center',
  },
  contactMethods: {
    gap: 12,
  },
  contactMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 2,
  },
  contactSubtitle: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.foreground,
  },
  categoriesList: {
    marginBottom: 20,
  },
  categoriesContainer: {
    paddingRight: 20,
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedCategoryChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.foreground,
  },
  selectedCategoryChipText: {
    color: colors.background,
    fontWeight: '600',
  },
  faqContainer: {
    gap: 12,
  },
  faqItem: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    flex: 1,
    marginRight: 10,
  },
  faqAnswer: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 12,
    lineHeight: 20,
  },
  appInfo: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.foreground,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancelText: {
    fontSize: 16,
    color: colors.mutedForeground,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 8,
  },
  typeSelector: {
    gap: 8,
  },
  typeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },
  selectedTypeOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeOptionText: {
    fontSize: 14,
    color: colors.foreground,
    fontWeight: '500',
    textAlign: 'center',
  },
  selectedTypeOptionText: {
    color: colors.background,
    fontWeight: '600',
  },
  textArea: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.foreground,
    backgroundColor: colors.background,
    minHeight: 120,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
});

export default HelpSupportScreen;
