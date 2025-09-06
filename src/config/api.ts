import Constants from 'expo-constants';

// Get API URL from environment variables with proper fallback
const getApiBaseUrl = () => {
  // First priority: Environment variable
  const envApiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envApiUrl) {
    console.log('🌐 Using environment API URL:', envApiUrl);
    return envApiUrl;
  }
  
  // Second priority: Expo config
  const configApiUrl = Constants.expoConfig?.extra?.apiUrl;
  if (configApiUrl) {
    console.log('🌐 Using config API URL:', configApiUrl);
    return configApiUrl;
  }
  
  // Third priority: Dynamic development URL
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (debuggerHost && debuggerHost !== 'localhost' && debuggerHost !== '127.0.0.1') {
    const dynamicUrl = `http://${debuggerHost}:3000`;
    console.log('🌐 Using dynamic API URL:', dynamicUrl);
    return dynamicUrl;
  }
  
  // Final fallback
  const fallbackUrl = 'http://localhost:3000';
  console.log('🌐 Using fallback API URL:', fallbackUrl);
  return fallbackUrl;
};

export const API_BASE_URL = getApiBaseUrl();

export const API_CONFIG = {
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// Log the API URL for debugging
console.log('🌐 API Base URL:', API_BASE_URL);
console.log('📱 Platform:', Constants.platform);
console.log('🔗 Host URI:', Constants.expoConfig?.hostUri);
