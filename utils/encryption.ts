import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Key for storing the encryption key
const ENCRYPTION_KEY_STORAGE = 'secure_notes_encryption_key';

// Generate a random string for encryption key
const generateRandomKey = (length = 32) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Generate a random encryption key if not exists
export const ensureEncryptionKey = async (): Promise<string> => {
  let key = await AsyncStorage.getItem(ENCRYPTION_KEY_STORAGE);
  
  if (!key) {
    // Generate a random key
    const randomKey = generateRandomKey(32);
    await AsyncStorage.setItem(ENCRYPTION_KEY_STORAGE, randomKey);
    return randomKey;
  }
  
  return key;
};

// Simple XOR encryption (for demonstration purposes)
// In a production app, use a more robust encryption library
export const encrypt = async (data: string): Promise<string> => {
  const key = await ensureEncryptionKey();
  
  // Simple XOR encryption
  let result = '';
  for (let i = 0; i < data.length; i++) {
    const charCode = data.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  
  // Convert to base64 for storage
  return Buffer.from(result).toString('base64');
};

// Decrypt data
export const decrypt = async (encryptedData: string): Promise<string> => {
  const key = await ensureEncryptionKey();
  
  try {
    // Convert from base64
    const data = Buffer.from(encryptedData, 'base64').toString();
    
    // Simple XOR decryption
    let result = '';
    for (let i = 0; i < data.length; i++) {
      const charCode = data.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode);
    }
    
    return result;
  } catch (error) {
    console.error('Decryption error:', error);
    return ''; // Return empty string on error
  }
};