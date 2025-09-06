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

interface ThemeModalProps {
  visible: boolean;
  onClose: () => void;
  onThemeSelect: (theme: 'light' | 'dark') => void;
}

const { width } = Dimensions.get('window');

const ThemeModal: React.FC<ThemeModalProps> = ({ visible, onClose, onThemeSelect }) => {
  const { colors, theme: currentTheme, availableThemes } = useTheme();
  const { translations } = useLanguage();
  const styles = createStyles(colors);

  const themeColors = {
    light: {
      primary: '#171717',
      secondary: '#737373',
      preview: ['#ffffff', '#f5f5f5', '#e5e5e5'],
      icon: 'sunny-outline'
    },
    dark: {
      primary: '#fafafa',
      secondary: '#a3a3a3',
      preview: ['#0a0a0a', '#171717', '#262626'],
      icon: 'moon-outline'
    }
  };

  const handleThemeSelect = (themeKey: 'light' | 'dark') => {
    onThemeSelect(themeKey);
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
            <Text style={styles.title}>{translations.selectTheme}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View style={styles.themeList}>
            {availableThemes.map((themeOption) => {
              const isSelected = currentTheme === themeOption.key;
              const themeColor = themeColors[themeOption.key as keyof typeof themeColors];
              
              return (
                <TouchableOpacity
                  key={themeOption.key}
                  style={[
                    styles.themeOption,
                    isSelected && styles.selectedTheme
                  ]}
                  onPress={() => handleThemeSelect(themeOption.key as 'light' | 'dark')}
                >
                  <View style={styles.themeInfo}>
                    <View style={styles.themePreview}>
                      <Ionicons 
                        name={themeColor.icon as any} 
                        size={32} 
                        color={themeColor.primary} 
                        style={styles.themeIcon}
                      />
                    </View>
                    <View style={styles.themeText}>
                      <Text style={[styles.themeName, isSelected && styles.selectedText]}>
                        {themeOption.name}
                      </Text>
                      <Text style={styles.themeDescription}>
                        {themeOption.key === 'light' && 'Light theme for daytime use'}
                        {themeOption.key === 'dark' && 'Dark theme for nighttime use'}
                      </Text>
                    </View>
                  </View>
                  
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={24} color={themeColor.primary} />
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
  themeList: {
    padding: 20,
  },
  themeOption: {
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
  selectedTheme: {
    borderColor: colors.primary,
    backgroundColor: colors.accent,
  },
  themeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  themePreview: {
    flexDirection: 'row',
    marginRight: 16,
    width: 60,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeIcon: {
    opacity: 0.8,
  },
  themeText: {
    flex: 1,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: 2,
  },
  selectedText: {
    color: colors.primary,
  },
  themeDescription: {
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

export default ThemeModal;
