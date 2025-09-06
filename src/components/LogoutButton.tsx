import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

interface LogoutButtonProps {
  onPress: () => void;
  text: string;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ onPress, text }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity style={styles.logoutButton} onPress={onPress}>
      <Ionicons name="log-out-outline" size={24} color={colors.destructiveForeground} />
      <Text style={styles.logoutButtonText}>{text}</Text>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  logoutButton: {
    backgroundColor: colors.destructive,
    marginHorizontal: 20,
    marginVertical: 20,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonText: {
    color: colors.destructiveForeground,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default LogoutButton;
