import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export const StealthModeInfo: React.FC = () => {
  const insets = useSafeAreaInsets();

  return (
    //<SafeAreaView style={[styles.safeArea, { paddingBottom: insets.bottom || 16 }]}>
    <View style={[styles.safeArea, { paddingBottom: insets.bottom || 16 }]}>
      <View style={styles.container}>
        <AlertTriangle size={20} color={colors.warning} style={styles.icon} />
        <View style={styles.textContainer}>
          <Text style={styles.title}>About Stealth Mode</Text>
          <Text style={styles.description}>
            Stealth Mode is an experimental feature that attempts to hide the app from your device's app list.
          </Text>
          <Text style={styles.platformNote}>
            {Platform.OS === 'ios'
              ? "Note: On iOS, this feature has limitations due to system restrictions. The app icon may still be visible."
              : "Note: On Android, this feature works by hiding the app launcher icon. The app will still be visible in system settings."}
          </Text>
          <Text style={styles.instructions}>
            To access the app when Stealth Mode is enabled, open your phone dialer and enter the unlock code (default: *#001122*#).
          </Text>
        </View>
      </View>
    </View>//</SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 0,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  icon: {
    marginRight: 12,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  platformNote: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  instructions: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
