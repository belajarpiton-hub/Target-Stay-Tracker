import React, { useEffect, useRef, useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Alert, Animated 
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { 
  Film, Gamepad2, Cigarette, Coffee, Wine, Smartphone, 
  Pizza, ShoppingBag, Moon, Bed, Flame, Target, Trash2, 
  RotateCcw, Trophy, Calendar, Clock 
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import Colors from '@/constants/colors';
import { useChallenges } from '@/contexts/ChallengeContext';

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

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getChallengeById, resetChallenge, deleteChallenge } = useChallenges();
  
  const challenge = getChallengeById(id || '');
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  if (!challenge) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Tantangan tidak ditemukan</Text>
      </View>
    );
  }

  const startDate = new Date(challenge.startDate);
  const diffTime = Math.abs(currentTime.getTime() - startDate.getTime());
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);

  const IconComponent = iconMap[challenge.icon] || Target;

  const handleReset = () => {
    Alert.alert(
      'Gagal Menahan?',
      'Tidak apa-apa, yang penting mencoba lagi! Hitungan akan direset dan percobaan sebelumnya akan disimpan.',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            if (Platform.OS !== 'web') {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
            resetChallenge(challenge.id);
            console.log('Challenge reset:', challenge.name);
          }
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus Tantangan?',
      'Semua data termasuk riwayat akan dihapus permanen.',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive',
          onPress: () => {
            deleteChallenge(challenge.id);
            router.back();
          }
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          title: '',
          headerStyle: { backgroundColor: Colors.dark.background },
          headerTintColor: Colors.dark.text,
          headerShadowVisible: false,
          headerRight: () => (
            <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
              <Trash2 size={22} color={Colors.dark.danger} />
            </TouchableOpacity>
          ),
        }}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Animated.View 
            style={[
              styles.iconContainer, 
              { 
                backgroundColor: challenge.color + '20',
                transform: [{ scale: pulseAnim }],
              }
            ]}
          >
            <IconComponent size={48} color={challenge.color} />
          </Animated.View>
          <Text style={styles.challengeName}>{challenge.name}</Text>
          {challenge.description && (
            <Text style={styles.description}>{challenge.description}</Text>
          )}
        </View>

        <View style={styles.counterSection}>
          <Text style={[styles.daysCount, { color: challenge.color }]}>{days}</Text>
          <Text style={styles.daysLabel}>Hari</Text>
          
          <View style={styles.timeRow}>
            <View style={styles.timeUnit}>
              <Text style={styles.timeValue}>{hours.toString().padStart(2, '0')}</Text>
              <Text style={styles.timeLabel}>Jam</Text>
            </View>
            <Text style={styles.timeSeparator}>:</Text>
            <View style={styles.timeUnit}>
              <Text style={styles.timeValue}>{minutes.toString().padStart(2, '0')}</Text>
              <Text style={styles.timeLabel}>Menit</Text>
            </View>
            <Text style={styles.timeSeparator}>:</Text>
            <View style={styles.timeUnit}>
              <Text style={styles.timeValue}>{seconds.toString().padStart(2, '0')}</Text>
              <Text style={styles.timeLabel}>Detik</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Trophy size={24} color={Colors.dark.accent} />
            <Text style={styles.statValue}>{challenge.bestStreak}</Text>
            <Text style={styles.statLabel}>Rekor Terbaik</Text>
          </View>
          <View style={styles.statCard}>
            <RotateCcw size={24} color={Colors.dark.textSecondary} />
            <Text style={styles.statValue}>{challenge.attempts.length}</Text>
            <Text style={styles.statLabel}>Total Reset</Text>
          </View>
        </View>

        <View style={styles.startDateCard}>
          <Calendar size={20} color={challenge.color} />
          <View style={styles.startDateInfo}>
            <Text style={styles.startDateLabel}>Dimulai pada</Text>
            <Text style={styles.startDateValue}>{formatDate(challenge.startDate)}</Text>
          </View>
        </View>

        {challenge.attempts.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Riwayat Percobaan</Text>
            {challenge.attempts.map((attempt, index) => (
              <View key={attempt.id} style={styles.historyItem}>
                <View style={styles.historyBadge}>
                  <Clock size={16} color={Colors.dark.textMuted} />
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyDays}>
                    {attempt.daysCompleted} hari
                  </Text>
                  <Text style={styles.historyDate}>
                    {formatDate(attempt.startDate)} - {formatDate(attempt.endDate)}
                  </Text>
                </View>
                {index === 0 && attempt.daysCompleted === challenge.bestStreak && (
                  <Trophy size={18} color={Colors.dark.accent} />
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.resetButton, { borderColor: challenge.color }]}
          onPress={handleReset}
          activeOpacity={0.8}
        >
          <RotateCcw size={22} color={challenge.color} />
          <Text style={[styles.resetButtonText, { color: challenge.color }]}>
            Saya Gagal, Reset Hitungan
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
  },
  headerButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  challengeName: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: Colors.dark.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  counterSection: {
    alignItems: 'center',
    marginBottom: 32,
    padding: 32,
    backgroundColor: Colors.dark.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  daysCount: {
    fontSize: 96,
    fontWeight: '900' as const,
    lineHeight: 110,
  },
  daysLabel: {
    fontSize: 24,
    fontWeight: '600' as const,
    color: Colors.dark.textSecondary,
    marginTop: -8,
    marginBottom: 20,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeUnit: {
    alignItems: 'center',
    minWidth: 60,
  },
  timeValue: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.dark.text,
  },
  timeLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  timeSeparator: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.dark.textMuted,
    marginHorizontal: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.dark.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 4,
  },
  startDateCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  startDateInfo: {
    marginLeft: 12,
  },
  startDateLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
  },
  startDateValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.dark.text,
    marginTop: 2,
  },
  historySection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.dark.text,
    marginBottom: 16,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  historyBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyInfo: {
    flex: 1,
    marginLeft: 12,
  },
  historyDays: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.dark.text,
  },
  historyDate: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: Colors.dark.background,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  resetButton: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
