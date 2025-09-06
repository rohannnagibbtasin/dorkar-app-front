import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';

interface EmergencyContact {
  id: string;
  title: string;
  subtitle: string;
  phone: string;
  icon: string;
  color: string;
  type: 'emergency' | 'support' | 'service';
}

const EmergencyContactScreen = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const emergencyContacts: EmergencyContact[] = [
    {
      id: '1',
      title: 'জাতীয় জরুরি সেবা',
      subtitle: 'পুলিশ, ফায়ার সার্ভিস, মেডিকেল ইমারজেন্সি',
      phone: '999',
      icon: 'alert-circle',
      color: '#FF4444',
      type: 'emergency',
    },
    {
      id: '2',
      title: 'পুলিশ জরুরি',
      subtitle: 'অপরাধ রিপোর্ট ও সহায়তা',
      phone: '100',
      icon: 'shield',
      color: '#2196F3',
      type: 'emergency',
    },
    {
      id: '3',
      title: 'ফায়ার সার্ভিস',
      subtitle: 'আগুন ও উদ্ধার কাজ',
      phone: '102',
      icon: 'flame',
      color: '#FF5722',
      type: 'emergency',
    },
    {
      id: '4',
      title: 'মেডিকেল ইমারজেন্সি',
      subtitle: 'অ্যাম্বুলেন্স ও চিকিৎসা সহায়তা',
      phone: '199',
      icon: 'medical',
      color: '#4CAF50',
      type: 'emergency',
    },
    {
      id: '5',
      title: 'মহিলা হেল্পলাইন',
      subtitle: 'নারী নির্যাতন প্রতিরোধ',
      phone: '109',
      icon: 'woman',
      color: '#E91E63',
      type: 'emergency',
    },
    {
      id: '6',
      title: 'শিশু হেল্পলাইন',
      subtitle: 'শিশু নির্যাতন প্রতিরোধ',
      phone: '1098',
      icon: 'heart',
      color: '#3F51B5',
      type: 'emergency',
    },
    {
      id: '7',
      title: 'কাস্টমার সাপোর্ট',
      subtitle: 'অ্যাপ সমস্যা ও অর্ডার সহায়তা',
      phone: '+880-1700-000000',
      icon: 'headset',
      color: '#9C27B0',
      type: 'support',
    },
    {
      id: '8',
      title: 'ডেলিভারি সাপোর্ট',
      subtitle: 'ডেলিভারি ট্র্যাকিং ও সমস্যা',
      phone: '+880-1800-111111',
      icon: 'bicycle',
      color: '#FF9800',
      type: 'service',
    },
    {
      id: '9',
      title: 'পেমেন্ট সাপোর্ট',
      subtitle: 'পেমেন্ট ও রিফান্ড সমস্যা',
      phone: '+880-1900-222222',
      icon: 'card',
      color: '#607D8B',
      type: 'service',
    },
    {
      id: '10',
      title: 'মানসিক স্বাস্থ্য',
      subtitle: 'কাউন্সেলিং ও মানসিক সহায়তা',
      phone: '09611-677777',
      icon: 'flower',
      color: '#00BCD4',
      type: 'support',
    },
  ];

  const handleCall = (phone: string, title: string) => {
    Alert.alert(
      'Call Confirmation',
      `Do you want to call ${title}?\n${phone}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => {
            const phoneUrl = `tel:${phone.replace(/[^0-9+]/g, '')}`;
            Linking.openURL(phoneUrl).catch(() => {
              Alert.alert('Error', 'Unable to make a call');
            });
          },
        },
      ]
    );
  };

  const renderContactCard = (contact: EmergencyContact) => (
    <TouchableOpacity
      key={contact.id}
      style={[styles.contactCard, { backgroundColor: colors.card }]}
      onPress={() => handleCall(contact.phone, contact.title)}
      activeOpacity={0.7}
    >
      <View style={styles.contactContent}>
        <View style={[styles.iconContainer, { backgroundColor: contact.color + '20' }]}>
          <Ionicons name={contact.icon as any} size={28} color={contact.color} />
        </View>
        
        <View style={styles.contactInfo}>
          <Text style={[styles.contactTitle, { color: colors.foreground }]}>
            {contact.title}
          </Text>
          <Text style={[styles.contactSubtitle, { color: colors.mutedForeground }]}>
            {contact.subtitle}
          </Text>
          <Text style={[styles.phoneNumber, { color: contact.color }]}>
            {contact.phone}
          </Text>
        </View>
        
        <View style={styles.actionContainer}>
          <View style={[styles.callButton, { backgroundColor: contact.color }]}>
            <Ionicons name="call" size={20} color="#fff" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const getContactsByType = (type: string) => {
    return emergencyContacts.filter(contact => contact.type === type);
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={[styles.container, { paddingBottom: Math.max(insets.bottom + 75, 90) }]}>
      {/* Header */}
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E']}
        style={[styles.header, { paddingTop: Math.max(insets.top + 20, 40) }]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerInfo}>
            <View style={styles.avatarContainer}>
              <Ionicons name="call" size={24} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>ইমারজেন্সি কনটাক</Text>
              <Text style={styles.headerSubtitle}>দ্রুত সহায়তা পেতে</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="information-circle-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Emergency Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🚨 জরুরি সেবাসমূহ
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
            তাৎক্ষণিক জরুরি সহায়তার জন্য
          </Text>
          {getContactsByType('emergency').map(renderContactCard)}
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🎧 কাস্টমার সাপোর্ট
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
            অ্যাপ ও অর্ডার সংক্রান্ত সহায়তার জন্য
          </Text>
          {getContactsByType('support').map(renderContactCard)}
        </View>

        {/* Service Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            🛍️ সার্ভিস সাপোর্ট
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
            ডেলিভারি ও পেমেন্ট সহায়তার জন্য
          </Text>
          {getContactsByType('service').map(renderContactCard)}
        </View>

        {/* Important Note */}
        <View style={[styles.noteContainer, { backgroundColor: colors.secondary + '40' }]}>
          <Ionicons name="information-circle" size={20} color={colors.primary} />
          <Text style={[styles.noteText, { color: colors.foreground }]}>
            জীবন-মৃত্যুর জরুরি অবস্থায় তাৎক্ষণিক ৯৯৯ নম্বরে কল করুন। এই নম্বরগুলো ২৪/৭ উপলব্ধ।
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  contactCard: {
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contactSubtitle: {
    fontSize: 14,
    marginBottom: 6,
  },
  phoneNumber: {
    fontSize: 15,
    fontWeight: '500',
  },
  actionContainer: {
    alignItems: 'center',
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 12,
  },
});

export default EmergencyContactScreen;
