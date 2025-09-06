import React from 'react';
import { View, Text, Modal, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLanguage } from '../contexts/LanguageContext';

interface AISearchModalProps {
  visible: boolean;
  onClose: () => void;
}

const AISearchModal: React.FC<AISearchModalProps> = ({ visible, onClose }) => {
  const { translations } = useLanguage();

  const handleVoiceSearch = () => {
    onClose();
    Alert.alert(
      translations.voiceSearch,
      "🎤 Listening for your voice... Say the product you're looking for!",
      [
        {
          text: translations.cancel,
          style: "cancel"
        },
        {
          text: "Start Speaking",
          onPress: () => {
            // Simulate voice recognition
            setTimeout(() => {
              Alert.alert(
                "Voice Recognition",
                "🔍 Found products matching: 'wireless headphones'\n\nShowing search results...",
                [{ text: translations.ok }]
              );
            }, 2000);
          }
        }
      ]
    );
  };

  const handleImageSearch = () => {
    onClose();
    Alert.alert(
      translations.imageSearch,
      "📷 Take a photo or select from gallery to identify products",
      [
        {
          text: translations.cancel,
          style: "cancel"
        },
        {
          text: "Take Photo",
          onPress: () => {
            // Simulate camera capture and AI recognition
            setTimeout(() => {
              Alert.alert(
                "AI Recognition",
                "🤖 Product identified: 'Nike Air Max Sneakers'\n\nShowing similar products...",
                [{ text: "View Results" }]
              );
            }, 2000);
          }
        },
        {
          text: "Choose from Gallery",
          onPress: () => {
            // Simulate gallery selection and AI recognition
            setTimeout(() => {
              Alert.alert(
                "AI Recognition",
                "🤖 Product identified: 'Samsung Galaxy Phone'\n\nShowing similar products...",
                [{ text: "View Results" }]
              );
            }, 2000);
          }
        }
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{translations.aiSearch}</Text>
          <Text style={styles.modalSubtitle}>
            Find products using voice commands or by taking pictures
          </Text>

          <TouchableOpacity style={styles.modalButton} onPress={handleVoiceSearch}>
            <LinearGradient
              colors={['#FF6B6B', '#FF8E53']}
              style={styles.modalButtonGradient}
            >
              <Ionicons name="mic" size={24} color="#FFFFFF" />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>{translations.searchWithVoice}</Text>
                <Text style={styles.modalButtonDesc}>Speak to find products</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalButton} onPress={handleImageSearch}>
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.modalButtonGradient}
            >
              <Ionicons name="camera" size={24} color="#FFFFFF" />
              <View style={styles.modalButtonTextContainer}>
                <Text style={styles.modalButtonText}>{translations.searchWithImage}</Text>
                <Text style={styles.modalButtonDesc}>Take or upload a photo</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
            <Text style={styles.modalCloseText}>{translations.cancel}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  modalButton: {
    width: '100%',
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalButtonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  modalButtonTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalButtonDesc: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 2,
  },
  modalCloseButton: {
    marginTop: 20,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    backgroundColor: '#F8F9FA',
  },
  modalCloseText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AISearchModal;
