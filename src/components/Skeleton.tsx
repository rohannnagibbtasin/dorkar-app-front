import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

const Skeleton: React.FC<SkeletonProps> = ({ 
  width = '100%', 
  height = 20, 
  borderRadius = 4,
  style 
}) => {
  const { colors } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.muted, colors.mutedForeground + '40'],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor,
        },
        style,
      ]}
    />
  );
};

interface ProfileHeaderSkeletonProps {
  translations: {
    addPhoto: string;
  };
}

const ProfileHeaderSkeleton: React.FC<ProfileHeaderSkeletonProps> = ({ translations }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.profileHeader}>
      <View style={styles.profilePhotoContainer}>
        <Skeleton 
          width={100} 
          height={100} 
          borderRadius={50} 
          style={styles.profilePhotoSkeleton}
        />
        <View style={styles.addPhotoButton}>
          <View style={styles.cameraIcon} />
        </View>
      </View>
      
      <Skeleton 
        width={150} 
        height={24} 
        borderRadius={8} 
        style={styles.userNameSkeleton}
      />
      <Skeleton 
        width={180} 
        height={16} 
        borderRadius={6} 
        style={styles.userEmailSkeleton}
      />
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
  profilePhotoSkeleton: {
    borderWidth: 3,
    borderColor: colors.border,
  },
  addPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.card,
  },
  cameraIcon: {
    width: 16,
    height: 16,
    backgroundColor: colors.mutedForeground,
    borderRadius: 2,
  },
  userNameSkeleton: {
    marginBottom: 8,
  },
  userEmailSkeleton: {
    marginBottom: 4,
  },
});

export { Skeleton, ProfileHeaderSkeleton };

// Menu Section Skeleton
interface MenuSectionSkeletonProps {
  itemCount?: number;
}

export const MenuSectionSkeleton: React.FC<MenuSectionSkeletonProps> = ({ itemCount = 4 }) => {
  const { colors } = useTheme();
  
  const menuItemSkeletonStyles = StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      marginHorizontal: 16,
      marginBottom: 16,
      borderRadius: 12,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    title: {
      marginBottom: 12,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    lastItem: {
      borderBottomWidth: 0,
    },
    icon: {
      marginRight: 16,
    },
    textContainer: {
      flex: 1,
    },
    titleSkeleton: {
      marginBottom: 4,
    },
    arrow: {
      marginLeft: 8,
    },
  });

  return (
    <View style={menuItemSkeletonStyles.container}>
      {/* Section Title */}
      <Skeleton 
        width={120} 
        height={18} 
        borderRadius={6} 
        style={menuItemSkeletonStyles.title}
      />
      
      {/* Menu Items */}
      {Array.from({ length: itemCount }).map((_, index) => (
        <View 
          key={index} 
          style={[
            menuItemSkeletonStyles.item, 
            index === itemCount - 1 && menuItemSkeletonStyles.lastItem
          ]}
        >
          {/* Icon */}
          <Skeleton 
            width={24} 
            height={24} 
            borderRadius={12} 
            style={menuItemSkeletonStyles.icon}
          />
          
          {/* Text */}
          <View style={menuItemSkeletonStyles.textContainer}>
            <Skeleton 
              width="70%" 
              height={16} 
              borderRadius={4} 
              style={menuItemSkeletonStyles.titleSkeleton}
            />
          </View>
          
          {/* Arrow */}
          <Skeleton 
            width={16} 
            height={16} 
            borderRadius={8} 
            style={menuItemSkeletonStyles.arrow}
          />
        </View>
      ))}
    </View>
  );
};
