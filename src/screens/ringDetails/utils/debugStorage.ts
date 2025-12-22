// utils/debugStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const logAllStorage = async (label = 'STORAGE') => {
  const keys = await AsyncStorage.getAllKeys();
  console.log(`🧪 ${label} KEYS:`, keys);

  const entries = await AsyncStorage.multiGet(keys);
  console.log(`🧪 ${label} VALUES:`, entries);
};
