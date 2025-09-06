import AsyncStorage from '@react-native-async-storage/async-storage';

export const storeToken = async (token: string) => {
  try {
    // Validate that token is not null, undefined, or empty
    if (!token || typeof token !== 'string' || token.trim() === '') {
      throw new Error('Token is null, undefined, or empty');
    }
    
    const trimmedToken = token.trim();
    await AsyncStorage.setItem('token', trimmedToken);
  } catch (error) {
    console.error('Error storing token:', error);
    throw error; // Re-throw to let the calling function handle it
  }
};

export const getToken = async () => {
  try {
    return await AsyncStorage.getItem('token');
  } catch (error) {
    console.error('Error getting token', error);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('token');
  } catch (error) {
    console.error('Error removing token', error);
  }
};
