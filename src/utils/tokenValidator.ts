import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/client';

export const checkTokenValidity = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    
    if (!token) {
      return { valid: false, reason: 'No token' };
    }
    
    const response = await apiClient.get('/auth/profile');
    return { valid: true, user: response.data };
  } catch (error: any) {
    return { 
      valid: false, 
      reason: 'Token invalid/expired',
      status: error.response?.status,
      message: error.response?.data?.error
    };
  }
};

export const clearInvalidToken = async () => {
  await AsyncStorage.removeItem('token');
};
