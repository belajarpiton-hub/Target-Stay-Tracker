import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { 
  Film, Gamepad2, Cigarette, Coffee, Wine, Smartphone, 
  Pizza, ShoppingBag, Moon, Bed, Flame, Target 
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Challenge } from '@/types/challenge';

const iconMap: Record<string, React.ComponentType<any>> = {
  'film': Film,
  'gamepad-2': Gamepad2,
  'cigarette': Cigarette,
  'coffee': Coffee,
  'wine': Wine,
  'smartphone': Smartphone,
  'pizza': Pizza,
  'shopping-bag': ShoppingBag,
  'moon': Moon,
  'bed': Bed,
  'flame': Flame,
  'target': Target,
};

interface ChallengeCardProps {
  challenge: Challenge;
  onPress: () => void;
}

export default function ChallengeCard({ challenge, onPress }: ChallengeCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const startDate = new Date(challenge.startDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - startDate.getTime());
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const IconComponent = iconMap[challenge.icon] || Target;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View 
        style={[
          styles.card, 
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <View style={styles.cardContent}>
          <View style={[styles.iconContainer, { backgroundColor: challenge.color + '20' }]}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <IconComponent size={28} color={challenge.color} />
            </Animated.View>
          </View>
          
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>{challenge.name}</Text>
            <Text style={styles.description} numberOfLines={1}>
              {challenge.description || 'Tanpa deskripsi'}
            </Text>
          </View>
          
          <View style={styles.counter}>
            <Text style={[styles.days, { color: challenge.color }]}>{days}</Text>
            <Text style={styles.daysLabel}>hari</Text>
            {days === 0 && (
              <Text style={styles.hours}>{hours} jam</Text>
            )}
          </View>
        </View>
        
        {challenge.bestStreak > 0 && (
          <View style={styles.bestStreak}>
            <Text style={styles.bestStreakText}>
              Rekor: {challenge.bestStreak} hari
            </Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  counter: {
    alignItems: 'center',
    minWidth: 60,
  },
  days: {
    fontSize: 32,
    fontWeight: '800' as const,
  },
  daysLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: -2,
  },
  hours: {
    fontSize: 11,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  bestStreak: {
    backgroundColor: Colors.dark.surfaceLight,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  bestStreakText: {
    fontSize: 12,
    color: Colors.dark.accent,
    fontWeight: '600' as const,
  },
});
