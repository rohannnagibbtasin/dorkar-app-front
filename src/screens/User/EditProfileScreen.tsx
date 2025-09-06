import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import apiClient from '../../api/client';
import CustomAlert from '../../components/CustomAlert';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profilePhoto?: string;
  dateOfBirth?: string;
  gender?: string;
}

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { translations } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [alert, setAlert] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'error' as 'error' | 'success' | 'warning' | 'info',
    onConfirm: undefined as (() => void) | undefined,
    showCancel: false,
  });
  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    name: '',
    email: '',
    phone: '',
    profilePhoto: '',
    dateOfBirth: '',
    gender: '',
  });

  const styles = createStyles(colors);

  // Helper functions for custom alerts
  const showAlert = (
    title: string, 
    message: string, 
    type: 'error' | 'success' | 'warning' | 'info' = 'error',
    onConfirm?: () => void,
    showCancel = false
  ) => {
    setAlert({
      visible: true,
      title,
      message,
      type,
      onConfirm,
      showCancel,
    });
  };

  const hideAlert = () => {
    setAlert(prev => ({ ...prev, visible: false }));
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await apiClient.get('/users/profile');
      if (response.data) {
        setProfile(response.data);
      }
    } catch (error) {
      showAlert(
        'Error Loading Profile',
        'Failed to load your profile information. Please try again.',
        'error'
      );
    }
  };

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };

  const hideDatePicker = () => {
    setShowDatePicker(false);
  };

  const selectDate = (year: number, month: number, day: number) => {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setProfile({ ...profile, dateOfBirth: formattedDate });
    setShowDatePicker(false);
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      showAlert(
        'Name Required',
        'Please enter your full name to continue.',
        'warning'
      );
      return;
    }

    try {
      setLoading(true);
      const response = await apiClient.put('/users/profile', {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender?.toLowerCase(),
      });
      if (response.data) {
        setProfile(response.data);
      }
      showAlert(
        'Profile Updated!',
        'Your profile has been successfully updated.',
        'success',
        () => {
          hideAlert();
          navigation.goBack();
        }
      );
    } catch (error: any) {
      let message = 'Failed to update profile. Please try again.';
      
      if (error.response?.status === 400) {
        if (error.response?.data?.details) {
          message = error.response.data.details.join(', ');
        } else {
          message = error.response?.data?.error || message;
        }
      }
      
      showAlert(
        'Update Failed',
        message,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChangePhoto = () => {
    showAlert(
      'Change Profile Photo',
      'Choose how you would like to update your profile photo.',
      'info',
      () => {
        hideAlert();
        // Here you would implement photo selection logic
        showAlert(
          'Feature Coming Soon',
          'Photo upload functionality will be available in the next update.',
          'info'
        );
      },
      true
    );
  };

  // Modern shadcn-inspired date picker component
  const renderDatePicker = () => {
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(() => {
      if (profile.dateOfBirth) {
        const existingDate = new Date(profile.dateOfBirth);
        return !isNaN(existingDate.getTime()) ? existingDate.getFullYear() : currentYear - 25;
      }
      return currentYear - 25;
    });
    const [selectedMonth, setSelectedMonth] = useState(() => {
      if (profile.dateOfBirth) {
        const existingDate = new Date(profile.dateOfBirth);
        return !isNaN(existingDate.getTime()) ? existingDate.getMonth() : 0;
      }
      return 0;
    });
    const [selectedDay, setSelectedDay] = useState(() => {
      if (profile.dateOfBirth) {
        const existingDate = new Date(profile.dateOfBirth);
        return !isNaN(existingDate.getTime()) ? existingDate.getDate() : 1;
      }
      return 1;
    });
    
    const [currentStep, setCurrentStep] = useState<'year' | 'month' | 'day'>('year');

    const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const getDaysInMonth = (year: number, month: number) => {
      return new Date(year, month + 1, 0).getDate();
    };

    const handleYearSelect = (year: number) => {
      setSelectedYear(year);
      setCurrentStep('month');
    };

    const handleMonthSelect = (month: number) => {
      setSelectedMonth(month);
      // Adjust day if current day doesn't exist in new month
      const maxDays = getDaysInMonth(selectedYear, month);
      if (selectedDay > maxDays) {
        setSelectedDay(maxDays);
      }
      setCurrentStep('day');
    };

    const handleDaySelect = (day: number) => {
      setSelectedDay(day);
      selectDate(selectedYear, selectedMonth, day);
    };

    const goBack = () => {
      if (currentStep === 'day') setCurrentStep('month');
      else if (currentStep === 'month') setCurrentStep('year');
    };

    const confirmSelection = () => {
      selectDate(selectedYear, selectedMonth, selectedDay);
    };

    const cancelSelection = () => {
      setCurrentStep('year');
      setShowDatePicker(false);
    };

    const getStepTitle = () => {
      switch (currentStep) {
        case 'year': return 'Select Year';
        case 'month': return `Select Month for ${selectedYear}`;
        case 'day': return `Select Day for ${months[selectedMonth]} ${selectedYear}`;
        default: return 'Select Date';
      }
    };

    const getSelectedDatePreview = () => {
      const date = new Date(selectedYear, selectedMonth, selectedDay);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    };

    return (
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={cancelSelection}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modernDatePickerContainer}>
            {/* Header */}
            <View style={styles.modernDatePickerHeader}>
              <TouchableOpacity onPress={cancelSelection}>
                <Text style={styles.modernCancelButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modernDatePickerTitle}>{getStepTitle()}</Text>
              {currentStep !== 'year' ? (
                <TouchableOpacity onPress={goBack}>
                  <Text style={styles.modernBackButton}>Back</Text>
                </TouchableOpacity>
              ) : (
                <View style={{ width: 50 }} />
              )}
            </View>
            
            {/* Content */}
            <ScrollView style={styles.modernDatePickerContent} showsVerticalScrollIndicator={false}>
              {currentStep === 'year' && (
                <View style={styles.dateOptionsGrid}>
                  {years.map(year => (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.modernDateOption,
                        selectedYear === year && styles.modernDateOptionSelected
                      ]}
                      onPress={() => handleYearSelect(year)}
                    >
                      <Text style={[
                        styles.modernDateOptionText,
                        selectedYear === year && styles.modernDateOptionTextSelected
                      ]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {currentStep === 'month' && (
                <View style={styles.dateOptionsGrid}>
                  {months.map((month, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.modernDateOption,
                        selectedMonth === index && styles.modernDateOptionSelected
                      ]}
                      onPress={() => handleMonthSelect(index)}
                    >
                      <Text style={[
                        styles.modernDateOptionText,
                        selectedMonth === index && styles.modernDateOptionTextSelected
                      ]}>
                        {month}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {currentStep === 'day' && (
                <View style={styles.dateOptionsGrid}>
                  {Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }, (_, i) => i + 1).map(day => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.modernDateOption,
                        selectedDay === day && styles.modernDateOptionSelected
                      ]}
                      onPress={() => handleDaySelect(day)}
                    >
                      <Text style={[
                        styles.modernDateOptionText,
                        selectedDay === day && styles.modernDateOptionTextSelected
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>
            
            {/* Selected Date Preview & Confirm */}
            <View style={styles.selectedDatePreview}>
              <Text style={styles.selectedDateLabel}>Selected Date:</Text>
              <Text style={styles.selectedDateValue}>
                {getSelectedDatePreview()}
              </Text>
              {currentStep === 'day' && (
                <TouchableOpacity 
                  style={styles.confirmButton}
                  onPress={confirmSelection}
                >
                  <Text style={styles.confirmButtonText}>Confirm Selection</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    );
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
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity 
          style={styles.saveButton}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={[styles.saveText, { opacity: loading ? 0.5 : 1 }]}>
            {loading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Photo */}
        <View style={styles.photoSection}>
          <TouchableOpacity onPress={handleChangePhoto}>
            <View style={styles.photoContainer}>
              {profile.profilePhoto ? (
                <Image source={{ uri: profile.profilePhoto }} style={styles.profilePhoto} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="person" size={50} color={colors.mutedForeground} />
                </View>
              )}
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={16} color={colors.background} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              value={profile.name}
              onChangeText={(text) => setProfile({ ...profile, name: text })}
              placeholder="Enter your full name"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={profile.email}
              editable={false}
              placeholder="Email address"
              placeholderTextColor={colors.mutedForeground}
            />
            <Text style={styles.helpText}>Email cannot be changed</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={profile.phone}
              onChangeText={(text) => setProfile({ ...profile, phone: text })}
              placeholder="Enter your phone number"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity 
              style={[styles.input, styles.datePickerButton]}
              onPress={showDatePickerModal}
            >
              <Text style={[
                styles.datePickerText,
                { color: profile.dateOfBirth ? colors.foreground : colors.mutedForeground }
              ]}>
                {profile.dateOfBirth ? formatDateForDisplay(profile.dateOfBirth) : 'Select date of birth'}
              </Text>
              <Ionicons name="calendar-outline" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.genderContainer}>
              {['Male', 'Female', 'Other'].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[
                    styles.genderOption,
                    profile.gender === gender.toLowerCase() && styles.genderOptionSelected
                  ]}
                  onPress={() => setProfile({ ...profile, gender: gender.toLowerCase() })}
                >
                  <Text style={[
                    styles.genderText,
                    profile.gender === gender.toLowerCase() && styles.genderTextSelected
                  ]}>
                    {gender}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {renderDatePicker()}

      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        onClose={hideAlert}
        onConfirm={alert.onConfirm}
        showCancel={alert.showCancel}
        confirmText={alert.type === 'success' ? 'Great!' : 'OK'}
        cancelText="Cancel"
      />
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
  saveButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  content: {
    flex: 1,
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: colors.card,
    marginBottom: 20,
  },
  photoContainer: {
    position: 'relative',
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formSection: {
    paddingHorizontal: 20,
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
  disabledInput: {
    backgroundColor: colors.muted,
    color: colors.mutedForeground,
  },
  helpText: {
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
  },
  genderOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genderText: {
    fontSize: 16,
    color: colors.foreground,
  },
  genderTextSelected: {
    color: colors.background,
    fontWeight: '600',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  datePickerText: {
    fontSize: 16,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerContainer: {
    backgroundColor: colors.background,
    borderRadius: 15,
    width: '90%',
    maxHeight: '70%',
    paddingBottom: 20,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
  },
  cancelButton: {
    fontSize: 16,
    color: colors.primary,
  },
  backButtonText: {
    fontSize: 16,
    color: colors.primary,
  },
  dateOptionsContainer: {
    maxHeight: 300,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    padding: 20,
    paddingBottom: 10,
  },
  dateOption: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dateOptionText: {
    fontSize: 16,
    color: colors.foreground,
  },
  // Modern Date Picker Styles (shadcn-inspired)
  modernDatePickerContainer: {
    backgroundColor: colors.background,
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modernDatePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modernDatePickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  modernCancelButton: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.mutedForeground,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  modernConfirmButton: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.primary + '15',
    borderRadius: 8,
  },
  modernDatePickerContent: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    backgroundColor: colors.background,
  },
  datePickerSpinner: {
    backgroundColor: colors.background,
    borderRadius: 12,
  },
  selectedDatePreview: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.muted + '40',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  selectedDateLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.mutedForeground,
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  selectedDateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  // Additional Modern Date Picker Styles
  modernBackButton: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dateOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  modernDateOption: {
    width: '30%',
    marginHorizontal: '1.5%',
    marginVertical: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modernDateOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    transform: [{ scale: 1.02 }],
  },
  modernDateOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    textAlign: 'center',
  },
  modernDateOptionTextSelected: {
    color: colors.background,
    fontWeight: '700',
  },
  confirmButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 16,
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.background,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});

export default EditProfileScreen;
