import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { getSettings } from '@/utils/storage';

interface UseAutoLockProps {
  onLock: () => void;
  isAuthenticated: boolean;
}

export const useAutoLock = ({ onLock, isAuthenticated }: UseAutoLockProps) => {
  const [autoLockTime, setAutoLockTime] = useState<number>(10000); // Default 10 detik
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getSettings();
      setAutoLockTime(settings.autoLockTime || 10000); // fallback default
    };
    loadSettings();
  }, []);

  const resetLockTimer = () => {
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
    }

    if (isAuthenticated) {
      lockTimerRef.current = setTimeout(() => {
        onLock();
      }, autoLockTime);
    }
  };

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appStateRef.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        if (isAuthenticated) {
          onLock();
        }
      } else if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        resetLockTimer();
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, [isAuthenticated, onLock, autoLockTime]);

  useEffect(() => {
    if (isAuthenticated) {
      resetLockTimer();
    } else {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    }
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, [isAuthenticated, autoLockTime]);

  const handleUserActivity = () => {
    resetLockTimer();
  };

  return {
    autoLockTime,
    handleUserActivity,
  };
};
