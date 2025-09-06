import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'light' | 'dark';

// Shadcn-inspired color palettes
export const themes = {
  light: {
    name: 'Light',
    colors: {
      // Background colors
      background: '#ffffff',
      foreground: '#0a0a0a',
      card: '#ffffff',
      cardForeground: '#0a0a0a',
      popover: '#ffffff',
      popoverForeground: '#0a0a0a',
      
      // Primary colors
      primary: '#171717',
      primaryForeground: '#fafafa',
      
      // Secondary colors
      secondary: '#f5f5f5',
      secondaryForeground: '#171717',
      
      // Muted colors
      muted: '#f5f5f5',
      mutedForeground: '#737373',
      
      // Accent colors
      accent: '#f5f5f5',
      accentForeground: '#171717',
      
      // Destructive colors
      destructive: '#ef4444',
      destructiveForeground: '#fafafa',
      
      // Border and input colors
      border: '#e5e5e5',
      input: '#e5e5e5',
      ring: '#171717',
      
      // Status colors
      success: '#22c55e',
      warning: '#f59e0b',
      info: '#3b82f6',
      
      // Text colors
      textPrimary: '#0a0a0a',
      textSecondary: '#737373',
      textMuted: '#a3a3a3',
      
      // Surface colors
      surface: '#ffffff',
      surfaceVariant: '#f8fafc',
    }
  },
  dark: {
    name: 'Dark',
    colors: {
      // Background colors
      background: '#0a0a0a',
      foreground: '#fafafa',
      card: '#171717',
      cardForeground: '#fafafa',
      popover: '#171717',
      popoverForeground: '#fafafa',
      
      // Primary colors
      primary: '#fafafa',
      primaryForeground: '#0a0a0a',
      
      // Secondary colors
      secondary: '#262626',
      secondaryForeground: '#fafafa',
      
      // Muted colors
      muted: '#262626',
      mutedForeground: '#a3a3a3',
      
      // Accent colors
      accent: '#262626',
      accentForeground: '#fafafa',
      
      // Destructive colors
      destructive: '#dc2626',
      destructiveForeground: '#fafafa',
      
      // Border and input colors
      border: '#262626',
      input: '#262626',
      ring: '#fafafa',
      
      // Status colors
      success: '#16a34a',
      warning: '#d97706',
      info: '#2563eb',
      
      // Text colors
      textPrimary: '#fafafa',
      textSecondary: '#a3a3a3',
      textMuted: '#737373',
      
      // Surface colors
      surface: '#171717',
      surfaceVariant: '#1c1c1c',
    }
  }
};

interface ThemeContextType {
  theme: ThemeType;
  colors: typeof themes.light.colors;
  themeName: string;
  setTheme: (theme: ThemeType) => void;
  availableThemes: { key: ThemeType; name: string }[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'app_theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('light');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        setCurrentTheme(savedTheme as ThemeType);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const setTheme = async (theme: ThemeType) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
      setCurrentTheme(theme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const availableThemes = [
    { key: 'light' as ThemeType, name: 'Light' },
    { key: 'dark' as ThemeType, name: 'Dark' }
  ];

  const value: ThemeContextType = {
    theme: currentTheme,
    colors: themes[currentTheme].colors,
    themeName: themes[currentTheme].name,
    setTheme,
    availableThemes
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
