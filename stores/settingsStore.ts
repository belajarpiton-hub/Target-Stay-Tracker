import { create } from 'zustand';
import { AppSettings, DEFAULT_SETTINGS, getSettings, saveSettings } from '@/utils/storage';

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchSettings: () => Promise<void>;
  updateAutoLockTime: (time: number) => Promise<void>;
  updateStealthMode: (enabled: boolean, code: string) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoading: false,
  error: null,
  
  fetchSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const settings = await getSettings();
      set({ settings, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch settings', isLoading: false });
    }
  },
  
  updateAutoLockTime: async (time: number) => {
    set({ isLoading: true, error: null });
    try {
      const updatedSettings = {
        ...get().settings,
        autoLockTime: time,
      };
      
      await saveSettings(updatedSettings);
      set({ settings: updatedSettings, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to update auto lock time', isLoading: false });
    }
  },
  
  updateStealthMode: async (enabled: boolean, code: string) => {
    set({ isLoading: true, error: null });
    try {
      const updatedSettings = {
        ...get().settings,
        stealthMode: enabled,
        unlockCode: code || '*#001122*#',
      };
      
      await saveSettings(updatedSettings);
      set({ settings: updatedSettings, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to update stealth mode', isLoading: false });
    }
  },
  
  resetSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      await saveSettings(DEFAULT_SETTINGS);
      set({ settings: DEFAULT_SETTINGS, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to reset settings', isLoading: false });
    }
  },
}));