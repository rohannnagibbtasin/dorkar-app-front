import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../../api/client';

interface UserSettings {
  language: string;
  theme: string;
  currency: string;
  notifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  orderUpdates: boolean;
  promotionalEmails: boolean;
  biometricAuth: boolean;
  autoBackup: boolean;
}

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  type: 'toggle' | 'select' | 'action';
  value?: boolean | string;
  options?: string[];
  icon: string;
  onPress?: () => void;
  onToggle?: (value: boolean) => void;
}

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { colors, theme, setTheme } = useTheme();
  const { language, setLanguage, translations } = useLanguage();
  
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    language: 'en',
    theme: 'light',
    currency: 'BDT',
    notifications: true,
    emailNotifications: false,
    pushNotifications: true,
    orderUpdates: true,
    promotionalEmails: false,
    biometricAuth: false,
    autoBackup: true,
  });
  
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);

  const styles = createStyles(colors);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await apiClient.get('/users/settings');
      if (response.data) {
        setSettings(response.data);
        // Update local theme and language contexts
        if (response.data.theme !== theme) {
          setTheme(response.data.theme);
        }
        if (response.data.language !== language) {
          setLanguage(response.data.language);
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const updateSetting = async (key: string, value: any) => {
    try {
      setLoading(true);
      const response = await apiClient.put(`/users/settings/${key}`, { value });
      if (response.data) {
        setSettings(response.data);
        
        // Update contexts if needed
        if (key === 'theme') {
          setTheme(value);
        } else if (key === 'language') {
          setLanguage(value);
        }
      }
    } catch (error) {
      console.error('Error updating setting:', error);
      Alert.alert('Error', 'Failed to update setting');
    } finally {
      setLoading(false);
    }
  };

  const currencies = [
    { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
  ];

  const availableLanguages = [
    { code: 'en', name: 'English' },
    { code: 'bn', name: 'বাংলা' }
  ];

  const getLanguageName = (code: string) => {
    return availableLanguages.find(lang => lang.code === code)?.name || 'English';
  };

  const toggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    updateSetting('theme', newTheme);
  };

  const settingSections = [
    {
      title: 'Appearance',
      items: [
        {
          id: 'theme',
          title: 'Dark Mode',
          subtitle: 'Enable dark theme',
          type: 'toggle',
          value: settings.theme === 'dark',
          icon: 'moon',
          onToggle: toggleTheme,
        },
        {
          id: 'language',
          title: 'Language',
          subtitle: getLanguageName(settings.language),
          type: 'select',
          icon: 'language',
          onPress: () => setLanguageModalVisible(true),
        },
        {
          id: 'currency',
          title: 'Currency',
          subtitle: `${settings.currency} (${currencies.find(c => c.code === settings.currency)?.symbol})`,
          type: 'select',
          icon: 'cash',
          onPress: () => setCurrencyModalVisible(true),
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        {
          id: 'notifications',
          title: 'All Notifications',
          subtitle: 'Enable all notifications',
          type: 'toggle',
          value: settings.notifications,
          icon: 'notifications',
          onToggle: (value: boolean) => updateSetting('notifications', value),
        },
        {
          id: 'push',
          title: 'Push Notifications',
          subtitle: 'Receive push notifications',
          type: 'toggle',
          value: settings.pushNotifications,
          icon: 'phone-portrait',
          onToggle: (value: boolean) => updateSetting('pushNotifications', value),
        },
        {
          id: 'email',
          title: 'Email Notifications',
          subtitle: 'Receive email notifications',
          type: 'toggle',
          value: settings.emailNotifications,
          icon: 'mail',
          onToggle: (value: boolean) => updateSetting('emailNotifications', value),
        },
        {
          id: 'orders',
          title: 'Order Updates',
          subtitle: 'Get notified about order status',
          type: 'toggle',
          value: settings.orderUpdates,
          icon: 'bag',
          onToggle: (value: boolean) => updateSetting('orderUpdates', value),
        },
        {
          id: 'promotions',
          title: 'Promotional Emails',
          subtitle: 'Receive offers and deals',
          type: 'toggle',
          value: settings.promotionalEmails,
          icon: 'gift',
          onToggle: (value: boolean) => updateSetting('promotionalEmails', value),
        },
      ],
    },
    {
      title: 'Security & Privacy',
      items: [
        {
          id: 'biometric',
          title: 'Biometric Authentication',
          subtitle: 'Use fingerprint or face ID',
          type: 'toggle',
          value: settings.biometricAuth,
          icon: 'finger-print',
          onToggle: (value: boolean) => updateSetting('biometricAuth', value),
        },
        {
          id: 'privacy',
          title: 'Privacy Policy',
          subtitle: 'View our privacy policy',
          type: 'action',
          icon: 'shield-checkmark',
          onPress: () => Alert.alert('Privacy Policy', 'Privacy policy content will be displayed here.'),
        },
        {
          id: 'terms',
          title: 'Terms of Service',
          subtitle: 'View terms and conditions',
          type: 'action',
          icon: 'document-text',
          onPress: () => Alert.alert('Terms of Service', 'Terms of service content will be displayed here.'),
        },
      ],
    },
    {
      title: 'Data & Storage',
      items: [
        {
          id: 'backup',
          title: 'Auto Backup',
          subtitle: 'Automatically backup app data',
          type: 'toggle',
          value: settings.autoBackup,
          icon: 'cloud',
          onToggle: (value: boolean) => updateSetting('autoBackup', value),
        },
        {
          id: 'cache',
          title: 'Clear Cache',
          subtitle: 'Clear app cache data',
          type: 'action',
          icon: 'trash',
          onPress: () => {
            Alert.alert(
              'Clear Cache',
              'Are you sure you want to clear app cache? This will remove temporary files.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearCache }
              ]
            );
          },
        },
        {
          id: 'data',
          title: 'Download Data',
          subtitle: 'Download your data',
          type: 'action',
          icon: 'download',
          onPress: () => Alert.alert('Download Data', 'Your data download will start shortly.'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          id: 'contact',
          title: 'Contact Support',
          subtitle: 'Get help from our team',
          type: 'action',
          icon: 'headset',
          onPress: () => navigation.navigate('HelpSupport' as never),
        },
        {
          id: 'feedback',
          title: 'Send Feedback',
          subtitle: 'Help us improve the app',
          type: 'action',
          icon: 'chatbubble',
          onPress: () => Alert.alert('Send Feedback', 'Feedback form will open here.'),
        },
        {
          id: 'rate',
          title: 'Rate App',
          subtitle: 'Rate us on the app store',
          type: 'action',
          icon: 'star',
          onPress: () => Alert.alert('Rate App', 'Redirecting to app store...'),
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          id: 'deactivate',
          title: 'Deactivate Account',
          subtitle: 'Temporarily deactivate account',
          type: 'action',
          icon: 'pause-circle',
          onPress: () => {
            Alert.alert(
              'Deactivate Account',
              'Are you sure you want to deactivate your account? You can reactivate it later.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Deactivate', style: 'destructive' }
              ]
            );
          },
        },
        {
          id: 'delete',
          title: 'Delete Account',
          subtitle: 'Permanently delete your account',
          type: 'action',
          icon: 'trash',
          onPress: () => {
            Alert.alert(
              'Delete Account',
              'Are you sure you want to permanently delete your account? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive' }
              ]
            );
          },
        },
      ],
    },
  ];

  const clearCache = async () => {
    try {
      // Clear cache logic here
      Alert.alert('Success', 'Cache cleared successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear cache');
    }
  };

  const renderSettingItem = (item: SettingItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.settingItem}
      onPress={item.onPress}
      disabled={item.type === 'toggle'}
    >
      <View style={styles.settingLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name={item.icon as any} size={20} color={colors.primary} />
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
          )}
        </View>
      </View>
      
      <View style={styles.settingRight}>
        {item.type === 'toggle' && (
          <Switch
            value={item.value as boolean}
            onValueChange={item.onToggle}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={item.value ? colors.background : colors.mutedForeground}
          />
        )}
        {item.type === 'select' && (
          <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
        )}
        {item.type === 'action' && (
          <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSection = (section: any) => (
    <View key={section.title} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.sectionContent}>
        {section.items.map(renderSettingItem)}
      </View>
    </View>
  );

  const renderLanguageModal = () => (
    <Modal
      visible={languageModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setLanguageModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Select Language</Text>
          <View style={{ width: 60 }} />
        </View>
        
        <FlatList
          data={availableLanguages}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => {
                setLanguage(item.code as any);
                setLanguageModalVisible(false);
                updateSetting('language', item.code);
              }}
            >
              <Text style={styles.optionText}>{item.name}</Text>
              {settings.language === item.code && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>
    </Modal>
  );

  const renderCurrencyModal = () => (
    <Modal
      visible={currencyModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setCurrencyModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Select Currency</Text>
          <View style={{ width: 60 }} />
        </View>
        
        <FlatList
          data={currencies}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => {
                updateSetting('currency', item.code);
                setCurrencyModalVisible(false);
              }}
            >
              <View>
                <Text style={styles.optionText}>{item.name}</Text>
                <Text style={styles.optionSubtext}>{item.code} ({item.symbol})</Text>
              </View>
              {settings.currency === item.code && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>
    </Modal>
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
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {settingSections.map(renderSection)}
        
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>App Version 1.0.0</Text>
          <Text style={styles.versionSubtext}>© 2024 ECommerce App</Text>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {renderLanguageModal()}
      {renderCurrencyModal()}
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
  content: {
    flex: 1,
  },
  section: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 15,
  },
  sectionContent: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.foreground,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  settingRight: {
    marginLeft: 12,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  versionText: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginBottom: 4,
  },
  versionSubtext: {
    fontSize: 12,
    color: colors.mutedForeground,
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
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: {
    fontSize: 16,
    color: colors.foreground,
    fontWeight: '500',
  },
  optionSubtext: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 2,
  },
});

export default SettingsScreen;
