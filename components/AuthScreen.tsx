import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { Fingerprint } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { AppState, AppStateStatus } from 'react-native';


interface AuthScreenProps {
  onAuthenticate: () => Promise<boolean>;
  isAuthenticating: boolean;
  authError: string | null;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticate,
  isAuthenticating,
  authError,
}) => {
  useEffect(() => {
    // Try to authenticate when component mounts
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
    //onAuthenticate();
  }, []);
 
  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      console.log('App is active, trying to re-authenticate...');
      onAuthenticate(); // ini akan memicu ulang fingerprint prompt
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Fingerprint size={80} color={colors.primary} />
        </View>
        <Text style={styles.title}>Secure Notes</Text>
        <Text style={styles.subtitle}>Your private thoughts, protected</Text>
      </View>

      <View style={styles.authContainer}>
        <TouchableOpacity
          style={styles.authButton}
          onPress={onAuthenticate}
          disabled={isAuthenticating}
        >
          <Fingerprint size={24} color="#FFFFFF" />
          <Text style={styles.authButtonText}>
            {isAuthenticating ? "Authenticating..." : "Authenticate with Fingerprint"}
          </Text>
        </TouchableOpacity>

        {authError && (
          <Text style={styles.errorText}>{authError}</Text>
        )}

        {Platform.OS === 'web' && (
          <Text style={styles.webNote}>
            Note: Biometric authentication is simulated on web. Click the button to continue.
          </Text>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          All your notes are encrypted and stored locally
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  authContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  authButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  authButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  errorText: {
    color: colors.danger,
    marginTop: 16,
    textAlign: 'center',
  },
  webNote: {
    color: colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
    fontSize: 12,
    maxWidth: 300,
  },
  footer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
});