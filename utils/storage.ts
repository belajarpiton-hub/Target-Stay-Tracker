import AsyncStorage from '@react-native-async-storage/async-storage';
import { encrypt, decrypt } from './encryption';

// Storage keys
const NOTES_STORAGE_KEY = 'secure_notes_data';
const SETTINGS_STORAGE_KEY = 'secure_notes_settings';
const STEALTH_MODE_KEY = 'secure_notes_stealth_mode';

// Note type definition
export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

// Settings type definition
export interface AppSettings {
  autoLockTime: number; // in milliseconds
  stealthMode: boolean;
  unlockCode: string;
}

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  autoLockTime: 60000, // 1 minute by default
  stealthMode: false,
  unlockCode: '*#001122*#',
};

// Save notes to secure storage
export const saveNotes = async (notes: Note[]): Promise<void> => {
  try {
    const notesString = JSON.stringify(notes);
    const encryptedNotes = await encrypt(notesString);
    await AsyncStorage.setItem(NOTES_STORAGE_KEY, encryptedNotes);
  } catch (error) {
    console.error('Error saving notes:', error);
    throw error;
  }
};

// Get notes from secure storage
export const getNotes = async (): Promise<Note[]> => {
  try {
    const encryptedNotes = await AsyncStorage.getItem(NOTES_STORAGE_KEY);
    if (!encryptedNotes) return [];
    
    const notesString = await decrypt(encryptedNotes);
    return JSON.parse(notesString);
  } catch (error) {
    console.error('Error getting notes:', error);
    return [];
  }
};

// Save settings to secure storage
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  try {
    const settingsString = JSON.stringify(settings);
    const encryptedSettings = await encrypt(settingsString);
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, encryptedSettings);
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

// Get settings from secure storage
export const getSettings = async (): Promise<AppSettings> => {
  try {
    const encryptedSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!encryptedSettings) return DEFAULT_SETTINGS;
    
    const settingsString = await decrypt(encryptedSettings);
    return JSON.parse(settingsString);
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
};

// Save stealth mode state
export const saveStealthMode = async (enabled: boolean, code: string): Promise<void> => {
  try {
    const stealthSettings = { enabled, code };
    await AsyncStorage.setItem(STEALTH_MODE_KEY, JSON.stringify(stealthSettings));
  } catch (error) {
    console.error('Error saving stealth mode:', error);
    throw error;
  }
};

// Get stealth mode state
export const getStealthMode = async (): Promise<{ enabled: boolean; code: string }> => {
  try {
    const stealthSettings = await AsyncStorage.getItem(STEALTH_MODE_KEY);
    if (!stealthSettings) return { enabled: false, code: '*#001122*#' };
    
    return JSON.parse(stealthSettings);
  } catch (error) {
    console.error('Error getting stealth mode:', error);
    return { enabled: false, code: '*#001122*#' };
  }
};