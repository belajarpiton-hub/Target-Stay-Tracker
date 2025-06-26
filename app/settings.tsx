import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Platform,
  TextInput,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '@/stores/settingsStore';
import { useNoteStore } from '@/stores/noteStore';
import { useAuth } from '@/hooks/useAuth';
import { useAutoLock } from '@/hooks/useAutoLock';
import { colors } from '@/constants/colors';
import { Trash2, LogOut } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { StealthModeInfo } from '@/components/StealthModeInfo';
import * as LocalAuthentication from 'expo-local-authentication';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';


const autoLockOptions = [
  { label: '10 seconds', value: 10000 },
  { label: '20 seconds', value: 20000 },
  { label: '30 seconds', value: 30000 },
  { label: '1 minute', value: 60000 },
  { label: '2 minutes', value: 120000 },
  { label: '5 minutes', value: 300000 },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, updateAutoLockTime, updateStealthMode } = useSettingsStore();
  const { clearNotes } = useNoteStore();
  const { logout, isAuthenticated } = useAuth();
  const { handleUserActivity } = useAutoLock({ onLock: logout, isAuthenticated });

  const [selectedAutoLockTime, setSelectedAutoLockTime] = useState(settings.autoLockTime);
  const [stealthModeEnabled, setStealthModeEnabled] = useState(settings.stealthMode);
  const [unlockCode, setUnlockCode] = useState(settings.unlockCode || '*#001122*#');

  useEffect(() => {
    setSelectedAutoLockTime(settings.autoLockTime);
    setStealthModeEnabled(settings.stealthMode);
    setUnlockCode(settings.unlockCode || '*#001122*#');
  }, [settings]);

  const handleAutoLockTimeChange = async (time: number) => {
    handleUserActivity();
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setSelectedAutoLockTime(time);
    await updateAutoLockTime(time);
  };

  const handleStealthModeToggle = async (value: boolean) => {
    handleUserActivity();
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }

    if (value) {
      Alert.alert(
        "Enable Stealth Mode",
        `Saat Mode Stealth (Siluman) diaktifkan...`,
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => {
              handleUserActivity();
              setStealthModeEnabled(false);
            }
          },
          {
            text: "Enable",
            onPress: async () => {
              handleUserActivity();
              setStealthModeEnabled(true);
              await updateStealthMode(true, unlockCode);
            }
          }
        ]
      );
    } else {
      setStealthModeEnabled(false);
      await updateStealthMode(false, unlockCode);
    }
  };

  const handleUnlockCodeChange = async (code: string) => {
    handleUserActivity();
    setUnlockCode(code);
    if (stealthModeEnabled) {
      await updateStealthMode(stealthModeEnabled, code);
    }
  };

  const handleClearNotes = () => {
    handleUserActivity();
    Alert.alert(
      "Clear All Notes",
      "Apakah Anda yakin ingin menghapus semua catatan?",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => {
            handleUserActivity();
          }
        },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            handleUserActivity();
            if (Platform.OS !== 'web') {
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
            const biometricAvailable = await LocalAuthentication.hasHardwareAsync();
            const enrolled = await LocalAuthentication.isEnrolledAsync();
            if (!biometricAvailable || !enrolled) {
              Alert.alert("Biometric Unavailable", "Your device does not support biometric authentication.");
              return;
            }
            const result = await LocalAuthentication.authenticateAsync({
              promptMessage: "Authenticate to delete all notes",
              fallbackLabel: "Enter passcode",
              cancelLabel: "Cancel",
            });
            if (result.success) {
              await clearNotes();
              Alert.alert("Success", "All notes have been deleted.");
            } else {
              Alert.alert("Authentication Failed", "Unable to verify your identity.");
            }
          }
        }
      ]
    );
  };

  const handleLogout = () => {
    handleUserActivity();
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    logout();
  };

return (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <GestureDetector gesture={Gesture.Tap().onStart(() => handleUserActivity())}>
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={[styles.scrollViewContent, { paddingHorizontal: 16 }]}
            keyboardShouldPersistTaps="handled"
          >
            {/* SECURITY SECTION */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Security</Text>

              <View style={styles.settingGroup}>
                <Text style={styles.settingTitle}>Auto Lock</Text>
                <Text style={styles.settingDescription}>
                  Lock the app automatically after a period of inactivity
                </Text>

                <View style={styles.optionsContainer}>
                  {autoLockOptions.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.optionButton,
                        selectedAutoLockTime === option.value && styles.optionButtonSelected,
                      ]}
                      onPress={() => {
                        handleUserActivity();
                        handleAutoLockTimeChange(option.value);
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selectedAutoLockTime === option.value && styles.optionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.settingGroup}>
                <View style={styles.settingHeader}>
                  <Text style={styles.settingTitle}>Stealth Mode</Text>
                  <Switch
                    value={stealthModeEnabled}
                    onValueChange={handleStealthModeToggle}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <Text style={styles.settingDescription}>
                  Hide the app from your device's app list
                </Text>

                <StealthModeInfo />

                <View style={styles.codeInputContainer}>
                  <Text style={styles.codeInputLabel}>Unlock Code</Text>
                  <TextInput
                    style={styles.codeInput}
                    value={unlockCode}
                    onChangeText={(text) => {
                      handleUserActivity();
                      handleUnlockCodeChange(text);
                    }}
                    placeholder="*#001122*#"
                    placeholderTextColor={colors.placeholder}
                  />
                  <Text style={styles.codeInputHint}>
                    Use a code format like *#123456*# for best compatibility
                  </Text>
                </View>
              </View>
            </View>

            {/* DATA MANAGEMENT */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Management</Text>
              <TouchableOpacity style={styles.dangerButton} onPress={handleClearNotes}>
                <Trash2 size={20} color={colors.danger} />
                <Text style={styles.dangerButtonText}>Clear All Notes</Text>
              </TouchableOpacity>
            </View>

            {/* LOCK APP */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <LogOut size={20} color="#FFFFFF" />
                <Text style={styles.logoutButtonText}>Lock App</Text>
              </TouchableOpacity>
            </View>

            {/* FOOTER */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Secure Notes v1.0.0</Text>
              <Text style={styles.footerSubtext}>
                All your notes are encrypted and stored locally on your device
              </Text>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </GestureDetector>
  </GestureHandlerRootView>
);


}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    backgroundColor: colors.background,
  },
  scrollViewContent: {
    paddingBottom: Platform.OS === 'android' ? 40 : 20,
    paddingTop: 16,
  },
  section: {
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 16,
  },
  settingGroup: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  settingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  settingDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  optionButton: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    margin: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    fontSize: 14,
    color: colors.text,
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  codeInputContainer: {
    marginTop: 16,
  },
  codeInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  codeInput: {
    backgroundColor: colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  codeInputHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.danger,
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
