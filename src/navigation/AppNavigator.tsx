import React, { useState, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getToken } from '../utils/auth';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import { AuthContext } from '../contexts/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setNavigationRef, setAuthStatusUpdater } from '../api/client';
import SplashScreen from '../components/SplashScreen';
import CartTabIcon from '../components/CartTabIcon';
import { useTheme } from '../contexts/ThemeContext';

import LoginScreen from '../screens/Auth/LoginScreen';
import SignupScreen from '../screens/Auth/SignupScreen';
import HomeScreen from '../screens/Home/HomeScreen';
import ProductScreen from '../screens/Product/ProductScreen';
import ShopScreen from '../screens/Shop/ShopScreen';
import AllCategoriesScreen from '../screens/AllCategoriesScreen';
import CategoryProductsScreen from '../screens/CategoryProductsScreen';
import SearchResultsScreen from '../screens/SearchResultsScreen';
import CartScreen from '../screens/Cart/CartScreen';
import CheckoutScreen from '../screens/Checkout/CheckoutScreen';
import UserScreen from '../screens/User/UserScreen';
import EmergencyContactScreen from '../screens/Emergency/EmergencyContactScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

// User Profile Screens
import EditProfileScreen from '../screens/User/EditProfileScreen';
import ChangePasswordScreen from '../screens/User/ChangePasswordScreen';
import MyOrdersScreen from '../screens/User/MyOrdersScreen';
import OrderDetailsScreen from '../screens/User/OrderDetailsScreen';
import WishlistScreen from '../screens/User/WishlistScreen';
import ManageAddressesScreen from '../screens/User/ManageAddressesScreen';
import PaymentMethodsScreen from '../screens/User/PaymentMethodsScreen';
import SettingsScreen from '../screens/User/SettingsScreen';
import HelpSupportScreen from '../screens/User/HelpSupportScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStackComponent = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

const HomeStackComponent = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeScreen" component={HomeScreen} />
        <Stack.Screen name="Product" component={ProductScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="AllCategories" component={AllCategoriesScreen} />
        <Stack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
        <Stack.Screen name="SearchResults" component={SearchResultsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
)

const AppTabsComponent = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = 'help-outline'; // Default icon

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
            return <Ionicons name={iconName as any} size={size} color={color} />;
          } else if (route.name === 'Cart') {
            return <CartTabIcon focused={focused} color={color} size={size} />;
          } else if (route.name === 'Emergency') {
            iconName = focused ? 'call' : 'call-outline';
            return <Ionicons name={iconName as any} size={size} color={color} />;
          } else if (route.name === 'User') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
            return <Ionicons name={iconName as any} size={size} color={color} />;
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 5),
          paddingTop: 8,
          height: 60 + Math.max(insets.bottom, 5),
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 2,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStackComponent} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Emergency" component={EmergencyContactScreen} />
      <Tab.Screen name="User" component={UserScreen} />
    </Tab.Navigator>
  );
};

const RootStack = createStackNavigator();

const AppNavigator = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authStatusKey, setAuthStatusKey] = useState(0);
  const navigationRef = useRef<any>(null);

  const updateAuthStatus = () => {
    setAuthStatusKey(prevKey => prevKey + 1);
  };

  useEffect(() => {
    // Set the navigation reference for the API client
    if (navigationRef.current) {
      setNavigationRef(navigationRef.current);
    }
    
    // Set the auth status updater
    setAuthStatusUpdater(updateAuthStatus);
  }, []);

  useEffect(() => {
    const checkToken = async () => {
      // Only show loading on initial load, not on auth updates
      if (authStatusKey === 0) {
        setIsLoading(true);
      }
      
      const token = await getToken();
      setIsAuthenticated(!!token);
      setIsLoading(false);
    };
    checkToken();
  }, [authStatusKey]);

  // Show loading only on initial app load, not on auth status changes
  if (isLoading && authStatusKey === 0) {
    return <SplashScreen />;
  }

  return (
    <AuthContext.Provider value={{ updateAuthStatus }}>
      <NavigationContainer ref={navigationRef}>
        <RootStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={isAuthenticated ? "AppTabs" : "AuthStack"}>
          <RootStack.Screen name="AuthStack" component={AuthStackComponent} />
          <RootStack.Screen name="AppTabs" component={AppTabsComponent} />
          <RootStack.Screen name="Checkout" component={CheckoutScreen} />
          
          {/* User Profile Screens */}
          <RootStack.Screen name="EditProfile" component={EditProfileScreen} />
          <RootStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
          <RootStack.Screen name="MyOrders" component={MyOrdersScreen} />
          <RootStack.Screen name="OrderDetails" component={OrderDetailsScreen} />
          <RootStack.Screen name="Wishlist" component={WishlistScreen} />
          <RootStack.Screen name="ManageAddresses" component={ManageAddressesScreen} />
          <RootStack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
          <RootStack.Screen name="Settings" component={SettingsScreen} />
          <RootStack.Screen name="HelpSupport" component={HelpSupportScreen} />
        </RootStack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
};

export default AppNavigator;
