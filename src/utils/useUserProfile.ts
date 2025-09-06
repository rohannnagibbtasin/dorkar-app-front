import { useState, useEffect, useContext, useCallback } from 'react';
import { Alert } from 'react-native';
import { useNavigation, CommonActions, useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { removeToken } from './auth';
import apiClient from '../api/client';
import { MenuItem } from '../components/MenuItemComponent';

interface User {
  name?: string;
  email?: string;
  id?: string;
  profilePhoto?: string;
}

export const useUserProfile = () => {
  const navigation = useNavigation();
  const authContext = useContext(AuthContext);
  const { language, setLanguage, translations } = useLanguage();
  const { theme, setTheme, availableThemes, themeName } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  if (!authContext) {
    throw new Error('UserScreen must be used within AuthContext.Provider');
  }

  const { updateAuthStatus } = authContext;

  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/profile');
      setUser(response.data);
    } catch (error: any) {
      // Error handling is now done globally by API interceptor
      // User will be automatically redirected to login if token is invalid
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchUserProfile();
    }, [fetchUserProfile])
  );

  const handleAddPhoto = () => {
    Alert.alert(
      translations.addPhoto,
      translations.choosePhotoSource,
      [
        { text: translations.camera },
        { text: translations.gallery },
        { text: translations.cancel, style: 'cancel' }
      ]
    );
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile' as never);
  };

  const handleChangePassword = () => {
    navigation.navigate('ChangePassword' as never);
  };

  const handleOrders = () => {
    navigation.navigate('MyOrders' as never);
  };

  const handleWishlist = () => {
    navigation.navigate('Wishlist' as never);
  };

  const handleAddresses = () => {
    navigation.navigate('ManageAddresses' as never);
  };

  const handlePayments = () => {
    navigation.navigate('PaymentMethods' as never);
  };

  const handleSettings = () => {
    navigation.navigate('Settings' as never);
  };

  const handleLanguageChange = () => {
    setLanguageModalVisible(true);
  };

  const handleThemeChange = () => {
    setThemeModalVisible(true);
  };

  const handleLanguageSelect = (selectedLanguage: 'en' | 'bn') => {
    setLanguage(selectedLanguage);
    setLanguageModalVisible(false);
  };

  const handleThemeSelect = (selectedTheme: 'light' | 'dark') => {
    setTheme(selectedTheme);
    setThemeModalVisible(false);
  };

  const handleHelp = () => {
    navigation.navigate('HelpSupport' as never);
  };

  const handleLogout = async () => {
    Alert.alert(
      translations.logout,
      translations.logoutConfirmation,
      [
        {
          text: translations.cancel,
          style: 'cancel'
        },
        {
          text: translations.logout,
          style: 'destructive',
          onPress: async () => {
            try {
              await removeToken();
              // Update auth status first
              updateAuthStatus();
              // Force immediate navigation to AuthStack
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'AuthStack' }],
                })
              );
            } catch (error) {
              console.error('Logout error:', error);
              // Even if there's an error, still try to logout
              updateAuthStatus();
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'AuthStack' }],
                })
              );
            }
          }
        }
      ]
    );
  };

  const accountMenuItems: MenuItem[] = [
    {
      id: 'editProfile',
      titleEn: 'Edit Profile',
      titleBn: 'প্রোফাইল সম্পাদনা',
      icon: 'person-outline',
      onPress: handleEditProfile,
      showArrow: true
    },
    {
      id: 'changePassword',
      titleEn: 'Change Password',
      titleBn: 'পাসওয়ার্ড পরিবর্তন',
      icon: 'lock-closed-outline',
      onPress: handleChangePassword,
      showArrow: true
    }
  ];

  const shoppingMenuItems: MenuItem[] = [
    {
      id: 'orders',
      titleEn: 'My Orders',
      titleBn: 'আমার অর্ডার',
      icon: 'bag-outline',
      onPress: handleOrders,
      showArrow: true
    },
    {
      id: 'wishlist',
      titleEn: 'Wishlist',
      titleBn: 'পছন্দের তালিকা',
      icon: 'heart-outline',
      onPress: handleWishlist,
      showArrow: true
    },
    {
      id: 'addresses',
      titleEn: 'Manage Addresses',
      titleBn: 'ঠিকানা পরিচালনা',
      icon: 'location-outline',
      onPress: handleAddresses,
      showArrow: true
    },
    {
      id: 'payments',
      titleEn: 'Payment Methods',
      titleBn: 'পেমেন্ট পদ্ধতি',
      icon: 'card-outline',
      onPress: handlePayments,
      showArrow: true
    }
  ];

  const supportMenuItems: MenuItem[] = [
    {
      id: 'settings',
      titleEn: 'Settings',
      titleBn: 'সেটিংস',
      icon: 'settings-outline',
      onPress: handleSettings,
      showArrow: true
    },
    {
      id: 'language',
      titleEn: 'Language',
      titleBn: 'ভাষা',
      icon: 'language-outline',
      onPress: handleLanguageChange,
      showArrow: true
    },
    {
      id: 'theme',
      titleEn: 'Theme',
      titleBn: 'থিম',
      icon: 'color-palette-outline',
      onPress: handleThemeChange,
      showArrow: true
    },
    {
      id: 'help',
      titleEn: 'Help & Support',
      titleBn: 'সাহায্য ও সহায়তা',
      icon: 'help-circle-outline',
      onPress: handleHelp,
      showArrow: true
    }
  ];

  return {
    user,
    loading,
    language,
    theme,
    themeName,
    translations,
    handleAddPhoto,
    handleLogout,
    accountMenuItems,
    shoppingMenuItems,
    supportMenuItems,
    languageModalVisible,
    themeModalVisible,
    setLanguageModalVisible,
    setThemeModalVisible,
    handleLanguageSelect,
    handleThemeSelect,
    refreshProfile: fetchUserProfile
  };
};
