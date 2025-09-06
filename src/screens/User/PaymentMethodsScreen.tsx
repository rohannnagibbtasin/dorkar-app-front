import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import apiClient from '../../api/client';

interface PaymentMethod {
  id: string;
  type: 'card' | 'mobile' | 'bank';
  cardType?: 'visa' | 'mastercard' | 'amex';
  cardNumber: string;
  holderName: string;
  expiryDate?: string;
  isDefault: boolean;
  provider?: string; // For mobile banking like bKash, Nagad
  accountNumber?: string; // For bank accounts
}

const PaymentMethodsScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { translations } = useLanguage();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [selectedType, setSelectedType] = useState<'card' | 'mobile' | 'bank'>('card');
  const [formData, setFormData] = useState<Partial<PaymentMethod>>({
    type: 'card',
    cardNumber: '',
    holderName: '',
    expiryDate: '',
    isDefault: false,
  });

  const styles = createStyles(colors);

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      // Simulated data - replace with actual API call
      const sampleMethods: PaymentMethod[] = [
        {
          id: '1',
          type: 'card',
          cardType: 'visa',
          cardNumber: '**** **** **** 1234',
          holderName: 'John Doe',
          expiryDate: '12/25',
          isDefault: true,
        },
        {
          id: '2',
          type: 'mobile',
          provider: 'bKash',
          cardNumber: '+880 171 234 5678',
          holderName: 'John Doe',
          isDefault: false,
        },
        {
          id: '3',
          type: 'card',
          cardType: 'mastercard',
          cardNumber: '**** **** **** 5678',
          holderName: 'John Doe',
          expiryDate: '08/26',
          isDefault: false,
        }
      ];
      setPaymentMethods(sampleMethods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingMethod(null);
    setSelectedType('card');
    setFormData({
      type: 'card',
      cardNumber: '',
      holderName: '',
      expiryDate: '',
      isDefault: false,
    });
    setModalVisible(true);
  };

  const openEditModal = (method: PaymentMethod) => {
    setEditingMethod(method);
    setSelectedType(method.type);
    setFormData(method);
    setModalVisible(true);
  };

  const savePaymentMethod = async () => {
    if (!formData.cardNumber || !formData.holderName) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      if (editingMethod) {
        // Update existing method
        setPaymentMethods(paymentMethods.map(method => 
          method.id === editingMethod.id ? { ...formData, id: editingMethod.id } as PaymentMethod : method
        ));
      } else {
        // Add new method
        const newMethod: PaymentMethod = {
          ...formData,
          id: Date.now().toString(),
          type: selectedType,
        } as PaymentMethod;
        setPaymentMethods([...paymentMethods, newMethod]);
      }
      
      setModalVisible(false);
      Alert.alert('Success', editingMethod ? 'Payment method updated' : 'Payment method added');
    } catch (error) {
      console.error('Error saving payment method:', error);
      Alert.alert('Error', 'Failed to save payment method');
    }
  };

  const deletePaymentMethod = (methodId: string) => {
    Alert.alert(
      'Delete Payment Method',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPaymentMethods(paymentMethods.filter(method => method.id !== methodId));
          }
        }
      ]
    );
  };

  const setDefaultMethod = (methodId: string) => {
    setPaymentMethods(paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === methodId
    })));
  };

  const getCardTypeIcon = (cardType?: string): keyof typeof Ionicons.glyphMap => {
    switch (cardType) {
      case 'visa': return 'card';
      case 'mastercard': return 'card';
      case 'amex': return 'card';
      default: return 'card';
    }
  };

  const getMethodIcon = (method: PaymentMethod): keyof typeof Ionicons.glyphMap => {
    switch (method.type) {
      case 'card': return getCardTypeIcon(method.cardType);
      case 'mobile': return 'phone-portrait';
      case 'bank': return 'business';
      default: return 'card';
    }
  };

  const getMethodTitle = (method: PaymentMethod) => {
    switch (method.type) {
      case 'card':
        return method.cardType ? method.cardType.toUpperCase() : 'Credit Card';
      case 'mobile':
        return method.provider || 'Mobile Banking';
      case 'bank':
        return 'Bank Account';
      default:
        return 'Payment Method';
    }
  };

  const formatCardNumber = (number: string) => {
    // Format as card number with spaces
    return number.replace(/(.{4})/g, '$1 ').trim();
  };

  const detectCardType = (number: string): 'visa' | 'mastercard' | 'amex' | undefined => {
    if (number.startsWith('4')) return 'visa';
    if (number.startsWith('5')) return 'mastercard';
    if (number.startsWith('3')) return 'amex';
    return undefined;
  };

  const renderPaymentMethodItem = ({ item }: { item: PaymentMethod }) => (
    <TouchableOpacity style={styles.methodCard}>
      <View style={styles.methodHeader}>
        <View style={styles.methodInfo}>
          <Ionicons 
            name={getMethodIcon(item)} 
            size={20} 
            color={colors.primary} 
          />
          <View style={styles.methodDetails}>
            <Text style={styles.methodTitle}>{getMethodTitle(item)}</Text>
            <Text style={styles.methodNumber}>{item.cardNumber}</Text>
            {item.expiryDate && (
              <Text style={styles.expiryDate}>Expires {item.expiryDate}</Text>
            )}
          </View>
        </View>
        <View style={styles.methodActions}>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>Default</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openEditModal(item)}
          >
            <Ionicons name="pencil" size={16} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => deletePaymentMethod(item.id)}
          >
            <Ionicons name="trash" size={16} color="#FF4757" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.methodFooter}>
        <Text style={styles.holderName}>{item.holderName}</Text>
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.setDefaultButton}
            onPress={() => setDefaultMethod(item.id)}
          >
            <Text style={styles.setDefaultText}>Set as Default</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderTypeSelector = () => (
    <View style={styles.typeSelector}>
      {[
        { key: 'card', label: 'Credit/Debit Card', icon: 'card' },
        { key: 'mobile', label: 'Mobile Banking', icon: 'phone-portrait' },
        { key: 'bank', label: 'Bank Account', icon: 'business' }
      ].map((type) => (
        <TouchableOpacity
          key={type.key}
          style={[
            styles.typeOption,
            selectedType === type.key && styles.selectedTypeOption
          ]}
          onPress={() => {
            setSelectedType(type.key as any);
            setFormData({ ...formData, type: type.key as any });
          }}
        >
          <Ionicons 
            name={type.icon as any} 
            size={16} 
            color={selectedType === type.key ? colors.background : colors.foreground} 
          />
          <Text style={[
            styles.typeOptionText,
            selectedType === type.key && styles.selectedTypeOptionText
          ]}>
            {type.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFormFields = () => {
    switch (selectedType) {
      case 'card':
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Card Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.cardNumber}
                onChangeText={(text) => {
                  const cleanText = text.replace(/\s/g, '');
                  const formattedText = formatCardNumber(cleanText);
                  const cardType = detectCardType(cleanText);
                  setFormData({ 
                    ...formData, 
                    cardNumber: formattedText,
                    cardType: cardType 
                  });
                }}
                placeholder="1234 5678 9012 3456"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
                maxLength={19}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>Expiry Date *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.expiryDate}
                  onChangeText={(text) => {
                    // Format as MM/YY
                    let formatted = text.replace(/\D/g, '');
                    if (formatted.length >= 2) {
                      formatted = formatted.substring(0, 2) + '/' + formatted.substring(2, 4);
                    }
                    setFormData({ ...formData, expiryDate: formatted });
                  }}
                  placeholder="MM/YY"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={styles.label}>CVV *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>
          </>
        );

      case 'mobile':
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Banking Provider *</Text>
              <View style={styles.providerSelector}>
                {['bKash', 'Nagad', 'Rocket', 'SureCash'].map((provider) => (
                  <TouchableOpacity
                    key={provider}
                    style={[
                      styles.providerOption,
                      formData.provider === provider && styles.selectedProviderOption
                    ]}
                    onPress={() => setFormData({ ...formData, provider })}
                  >
                    <Text style={[
                      styles.providerText,
                      formData.provider === provider && styles.selectedProviderText
                    ]}>
                      {provider}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.cardNumber}
                onChangeText={(text) => setFormData({ ...formData, cardNumber: text })}
                placeholder="+880 171 234 5678"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
              />
            </View>
          </>
        );

      case 'bank':
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bank Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.provider}
                onChangeText={(text) => setFormData({ ...formData, provider: text })}
                placeholder="Select or enter bank name"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.cardNumber}
                onChangeText={(text) => setFormData({ ...formData, cardNumber: text })}
                placeholder="Enter account number"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="numeric"
              />
            </View>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={openAddModal}
        >
          <Ionicons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={paymentMethods}
        renderItem={renderPaymentMethodItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="card-outline" size={64} color={colors.mutedForeground} />
            <Text style={styles.emptyText}>No payment methods</Text>
            <Text style={styles.emptySubtext}>
              Add your payment methods for quick checkout
            </Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={openAddModal}
            >
              <Text style={styles.addFirstButtonText}>Add Payment Method</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Payment Method Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingMethod ? 'Edit Payment Method' : 'Add Payment Method'}
            </Text>
            <TouchableOpacity onPress={savePaymentMethod}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Payment Type Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Payment Type</Text>
              {renderTypeSelector()}
            </View>

            {/* Dynamic Form Fields */}
            {renderFormFields()}

            {/* Common Fields */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account Holder Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.holderName}
                onChangeText={(text) => setFormData({ ...formData, holderName: text })}
                placeholder="Enter full name"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.checkboxContainer}>
              <Switch
                value={formData.isDefault}
                onValueChange={(value) => setFormData({ ...formData, isDefault: value })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={formData.isDefault ? colors.background : colors.mutedForeground}
              />
              <Text style={styles.checkboxText}>Set as default payment method</Text>
            </View>

            <View style={{ height: 50 }} />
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
  addButton: {
    padding: 5,
  },
  listContainer: {
    padding: 20,
  },
  methodCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  methodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  methodDetails: {
    marginLeft: 12,
    flex: 1,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 4,
  },
  methodNumber: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginBottom: 2,
  },
  expiryDate: {
    fontSize: 12,
    color: colors.mutedForeground,
  },
  methodActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  defaultBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.background,
  },
  actionButton: {
    padding: 6,
  },
  methodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  holderName: {
    fontSize: 14,
    color: colors.foreground,
    fontWeight: '500',
  },
  setDefaultButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 6,
  },
  setDefaultText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 8,
    textAlign: 'center',
  },
  addFirstButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  addFirstButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.background,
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
  typeSelector: {
    gap: 10,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    gap: 10,
  },
  selectedTypeOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeOptionText: {
    fontSize: 14,
    color: colors.foreground,
    fontWeight: '500',
  },
  selectedTypeOptionText: {
    color: colors.background,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
  },
  providerSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  providerOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  selectedProviderOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  providerText: {
    fontSize: 14,
    color: colors.foreground,
    fontWeight: '500',
  },
  selectedProviderText: {
    color: colors.background,
    fontWeight: '600',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  checkboxText: {
    fontSize: 16,
    color: colors.foreground,
  },
});

export default PaymentMethodsScreen;
