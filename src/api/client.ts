import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { API_CONFIG } from '../config/api';

// Navigation reference to be set from the root navigator
let navigationRef: any = null;
let authStatusUpdater: (() => void) | null = null;

export const setNavigationRef = (ref: any) => {
  navigationRef = ref;
};

export const setAuthStatusUpdater = (updater: () => void) => {
  authStatusUpdater = updater;
};

const apiClient = axios.create(API_CONFIG);

apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log the request for debugging
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    return config;
  },
  (error) => {
    console.log('❌ API Request Error:', error.message);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration globally
apiClient.interceptors.response.use(
  (response) => {
    // Log successful responses
    console.log(`✅ API Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Log the error for debugging
    console.log('❌ API Response Error:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      url: error.config?.url,
      baseURL: error.config?.baseURL
    });

    // Check if error is 401 (Unauthorized)
    if (error.response?.status === 401) {
      // Clear the invalid token
      await AsyncStorage.removeItem('token');
      
      // Update auth status if available
      if (authStatusUpdater) {
        authStatusUpdater();
      }
      
      // Redirect to login page if navigation is available
      if (navigationRef) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'AuthStack' }],
          })
        );
      }
      
      // Don't propagate the error to prevent showing error messages
      return Promise.resolve({ data: null });
    }

    // For other errors, propagate them normally
    return Promise.reject(error);
  }
);

export default apiClient;
