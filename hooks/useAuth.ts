import { useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Check if biometric authentication is available
  const checkBiometricAvailability = useCallback(async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    
    setIsBiometricAvailable(compatible && enrolled);
    
    return compatible && enrolled;
  }, []);

  // Authenticate user with biometrics
  const authenticate = useCallback(async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    
    try {
      // Check if biometric is available
      const biometricAvailable = await checkBiometricAvailability();
      
      if (!biometricAvailable) {
        if (Platform.OS === 'web') {
          // Web doesn't support biometrics, so we'll just authenticate for demo purposes
          setIsAuthenticated(true);
          return true;
        }
        
        setAuthError("Biometric authentication is not available on this device");
        return false;
      }
      
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to access your secure notes",
        fallbackLabel: "Use passcode",
        disableDeviceFallback: true,//false,
      });
      
      setIsAuthenticated(result.success);
      
      if (!result.success) {
        setAuthError(result.error ? String(result.error) : "Authentication failed");
      }
      
      return result.success;
    } catch (error) {
      console.error('Authentication error:', error);
      setAuthError("An error occurred during authentication");
      return false;
    } finally {
      setIsAuthenticating(false);
    }
  }, [checkBiometricAvailability]);

  // Log out user
  const logout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  // Check biometric availability on mount
  useEffect(() => {
    checkBiometricAvailability();
  }, [checkBiometricAvailability]);

  return {
    isAuthenticated,
    isBiometricAvailable,
    isAuthenticating,
    authError,
    authenticate,
    logout,
  };
};