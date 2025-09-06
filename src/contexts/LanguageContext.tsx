import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  translations: any;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Authentication
    login: 'Login',
    signup: 'Sign Up',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    name: 'Name',
    loginButton: 'Login',
    signupButton: 'Sign Up',
    forgotPassword: 'Forgot Password?',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    
    // Home Screen
    searchProducts: 'Search products...',
    aiSearch: 'AI Search',
    notifications: 'Notifications',
    categories: 'Categories',
    featuredProducts: 'Featured Products',
    
    // User Profile
    profile: 'Profile',
    editProfile: 'Edit Profile',
    changePassword: 'Change Password',
    addPhoto: 'Add Photo',
    orders: 'My Orders',
    wishlist: 'Wishlist',
    addresses: 'Manage Addresses',
    payments: 'Payment Methods',
    settings: 'Settings',
    language: 'Language',
    help: 'Help & Support',
    logout: 'Logout',
    account: 'Account',
    shopping: 'Shopping',
    support: 'Support & Settings',
    english: 'English',
    bengali: 'বাংলা',
    choosePhotoSource: 'Choose photo source',
    camera: 'Camera',
    gallery: 'Gallery',
    cancel: 'Cancel',
    editProfileComingSoon: 'Edit profile feature coming soon',
    changePasswordComingSoon: 'Change password feature coming soon',
    ordersComingSoon: 'Orders feature coming soon',
    wishlistComingSoon: 'Wishlist feature coming soon',
    addressManagementComingSoon: 'Address management coming soon',
    paymentMethodsComingSoon: 'Payment methods coming soon',
    settingsComingSoon: 'Settings feature coming soon',
    selectLanguage: 'Select language',
    helpSupportComingSoon: 'Help & support coming soon',
    logoutConfirmation: 'Are you sure you want to logout?',
    
    // AI Search
    voiceSearch: 'Voice Search',
    imageSearch: 'Image Search',
    searchWithVoice: 'Search with voice',
    searchWithImage: 'Search with image',
    
    // General
    loading: 'Loading...',
    error: 'Error',
    retry: 'Retry',
    ok: 'OK',
    yes: 'Yes',
    no: 'No',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    remove: 'Remove',
    close: 'Close',
    
    // Cart & Checkout
    cart: 'Cart',
    addToCart: 'Add to Cart',
    checkout: 'Checkout',
    total: 'Total',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    tax: 'Tax',
    
    // Product
    price: 'Price',
    description: 'Description',
    reviews: 'Reviews',
    rating: 'Rating',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
  },
  bn: {
    // Authentication
    login: 'লগইন',
    signup: 'সাইন আপ',
    email: 'ইমেইল',
    password: 'পাসওয়ার্ড',
    confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
    name: 'নাম',
    loginButton: 'লগইন',
    signupButton: 'সাইন আপ',
    forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    dontHaveAccount: 'অ্যাকাউন্ট নেই?',
    alreadyHaveAccount: 'ইতিমধ্যে অ্যাকাউন্ট আছে?',
    
    // Home Screen
    searchProducts: 'পণ্য খুঁজুন...',
    aiSearch: 'এআই সার্চ',
    notifications: 'বিজ্ঞপ্তি',
    categories: 'বিভাগসমূহ',
    featuredProducts: 'বিশেষ পণ্য',
    
    // User Profile
    profile: 'প্রোফাইল',
    editProfile: 'প্রোফাইল সম্পাদনা',
    changePassword: 'পাসওয়ার্ড পরিবর্তন',
    addPhoto: 'ছবি যোগ করুন',
    orders: 'আমার অর্ডার',
    wishlist: 'পছন্দের তালিকা',
    addresses: 'ঠিকানা পরিচালনা',
    payments: 'পেমেন্ট পদ্ধতি',
    settings: 'সেটিংস',
    language: 'ভাষা',
    help: 'সাহায্য ও সহায়তা',
    logout: 'লগআউট',
    account: 'অ্যাকাউন্ট',
    shopping: 'কেনাকাটা',
    support: 'সাহায্য ও সেটিংস',
    english: 'English',
    bengali: 'বাংলা',
    choosePhotoSource: 'ছবির উৎস নির্বাচন করুন',
    camera: 'ক্যামেরা',
    gallery: 'গ্যালারি',
    cancel: 'বাতিল',
    editProfileComingSoon: 'প্রোফাইল সম্পাদনা শীঘ্রই আসছে',
    changePasswordComingSoon: 'পাসওয়ার্ড পরিবর্তন শীঘ্রই আসছে',
    ordersComingSoon: 'অর্ডার ফিচার শীঘ্রই আসছে',
    wishlistComingSoon: 'পছন্দের তালিকা শীঘ্রই আসছে',
    addressManagementComingSoon: 'ঠিকানা পরিচালনা শীঘ্রই আসছে',
    paymentMethodsComingSoon: 'পেমেন্ট পদ্ধতি শীঘ্রই আসছে',
    settingsComingSoon: 'সেটিংস ফিচার শীঘ্রই আসছে',
    selectLanguage: 'ভাষা নির্বাচন করুন',
    helpSupportComingSoon: 'সাহায্য ও সহায়তা শীঘ্রই আসছে',
    logoutConfirmation: 'আপনি কি লগআউট করতে চান?',
    
    // AI Search
    voiceSearch: 'ভয়েস সার্চ',
    imageSearch: 'ছবি সার্চ',
    searchWithVoice: 'ভয়েস দিয়ে খুঁজুন',
    searchWithImage: 'ছবি দিয়ে খুঁজুন',
    
    // General
    loading: 'লোড হচ্ছে...',
    error: 'ত্রুটি',
    retry: 'পুনরায় চেষ্টা',
    ok: 'ঠিক আছে',
    yes: 'হ্যাঁ',
    no: 'না',
    save: 'সংরক্ষণ',
    delete: 'মুছুন',
    edit: 'সম্পাদনা',
    add: 'যোগ করুন',
    remove: 'সরান',
    close: 'বন্ধ',
    
    // Cart & Checkout
    cart: 'কার্ট',
    addToCart: 'কার্টে যোগ করুন',
    checkout: 'চেকআউট',
    total: 'মোট',
    subtotal: 'উপমোট',
    shipping: 'শিপিং',
    tax: 'কর',
    
    // Product
    price: 'দাম',
    description: 'বিবরণ',
    reviews: 'পর্যালোচনা',
    rating: 'রেটিং',
    inStock: 'স্টকে আছে',
    outOfStock: 'স্টকে নেই',
  }
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Load saved language on app start
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem('app_language');
        if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'bn')) {
          setLanguageState(savedLanguage as Language);
        }
      } catch (error) {
        console.error('Error loading language:', error);
      }
    };
    loadLanguage();
  }, []);

  const setLanguage = async (newLanguage: Language) => {
    try {
      await AsyncStorage.setItem('app_language', newLanguage);
      setLanguageState(newLanguage);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const value = {
    language,
    setLanguage,
    translations: translations[language]
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
