import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { ProfileHeaderSkeleton } from './Skeleton';

interface User {
  name?: string;
  email?: string;
  id?: string;
  profilePhoto?: string;
}

interface ProfileHeaderProps {
  user: User | null;
  loading?: boolean;
  onAddPhoto: () => void;
  translations: {
    addPhoto: string;
  };
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ 
  user, 
  loading = false, 
  onAddPhoto, 
  translations 
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  // Show skeleton while loading
  if (loading) {
    return <ProfileHeaderSkeleton translations={translations} />;
  }

  return (
    <View style={styles.profileHeader}>
      <TouchableOpacity style={styles.profilePhotoContainer} onPress={onAddPhoto}>
        {user?.profilePhoto ? (
          <Image source={{ uri: user.profilePhoto }} style={styles.profilePhoto} />
        ) : (
          <View style={styles.defaultProfilePhoto}>
            <Ionicons name="person" size={50} color={colors.mutedForeground} />
          </View>
        )}
        <View style={styles.addPhotoButton}>
          <Ionicons name="camera" size={16} color={colors.primaryForeground} />
        </View>
      </TouchableOpacity>
      
      <Text style={styles.userName}>{user?.name || 'User'}</Text>
      <Text style={styles.userEmail}>{user?.email || ''}</Text>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  profileHeader: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: colors.card,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  profilePhotoContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.muted,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  defaultProfilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  addPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.card,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.foreground,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default ProfileHeader;
