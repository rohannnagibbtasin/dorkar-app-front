import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { APP_ICONS } from '../constants/images';

const SplashScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image 
          source={APP_ICONS.icon256}
          style={styles.appIcon}
          resizeMode="contain"
        />
      </View>
      
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    </View>
  );
};

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  appIcon: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 100,
  },
  loadingText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '500',
  },
});

export default SplashScreen;
