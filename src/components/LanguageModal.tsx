import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageModalProps {
  visible: boolean;
  onClose: () => void;
  onLanguageSelect: (language: 'en' | 'bn') => void;
}

const { width } = Dimensions.get('window');

const LanguageModal: React.FC<LanguageModalProps> = ({ visible, onClose, onLanguageSelect }) => {
  const { colors } = useTheme();
  const { translations, language: currentLanguage } = useLanguage();
  const styles = createStyles(colors);

  const languages = [
    {
      key: 'en' as const,
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸',
      description: 'US English'
    },
    {
      key: 'bn' as const,
      name: 'Bengali',
      nativeName: 'বাংলা',
      flag: '🇧🇩',
      description: 'Bangladesh'
    }
  ];

  const handleLanguageSelect = (languageKey: 'en' | 'bn') => {
    onLanguageSelect(languageKey);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity 
          style={styles.modalContent}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={styles.title}>{translations.selectLanguage}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View style={styles.languageList}>
            {languages.map((lang) => {
              const isSelected = currentLanguage === lang.key;
              
              return (
                <TouchableOpacity
                  key={lang.key}
                  style={[
                    styles.languageOption,
                    isSelected && styles.selectedLanguage
                  ]}
                  onPress={() => handleLanguageSelect(lang.key)}
                >
                  <View style={styles.languageInfo}>
                    <Text style={styles.flagEmoji}>{lang.flag}</Text>
                    <View style={styles.languageText}>
                      <Text style={[styles.languageName, isSelected && styles.selectedText]}>
                        {lang.nativeName}
                      </Text>
                      <Text style={styles.languageDescription}>
                        {lang.description}
                      </Text>
                    </View>
                  </View>
                  
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>{translations.cancel}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 0,
    margin: 20,
    width: width - 40,
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.foreground,
  },
  closeButton: {
    padding: 4,
  },
  languageList: {
    padding: 20,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.background,
  },
  selectedLanguage: {
    borderColor: colors.primary,
    backgroundColor: colors.accent,
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flagEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  languageText: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 2,
  },
  selectedText: {
    color: colors.primary,
  },
  languageDescription: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  buttonContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  cancelButton: {
    backgroundColor: colors.secondary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.secondaryForeground,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LanguageModal;
