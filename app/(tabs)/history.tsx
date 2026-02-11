import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Trophy, Target, RotateCcw, TrendingUp } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useChallenges } from '@/contexts/ChallengeContext';

export default function HistoryScreen() {
  const { challenges } = useChallenges();

  const totalChallenges = challenges.length;
  const totalAttempts = challenges.reduce((sum, c) => sum + c.attempts.length, 0);
  const bestOverallStreak = Math.max(0, ...challenges.map(c => c.bestStreak));
  
  const totalDaysActive = challenges.reduce((sum, c) => {
    const startDate = new Date(c.startDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return sum + days;
  }, 0);

  const allAttempts = challenges
    .flatMap(c => c.attempts.map(a => ({ ...a, challengeName: c.name, color: c.color })))
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime())
    .slice(0, 10);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Statistik Kamu</Text>
      <Text style={styles.subtitle}>Pantau progress perjalananmu</Text>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.statCardLarge]}>
          <View style={[styles.statIconContainer, { backgroundColor: Colors.dark.accent + '20' }]}>
            <Trophy size={28} color={Colors.dark.accent} />
          </View>
          <Text style={[styles.statValue, { color: Colors.dark.accent }]}>{bestOverallStreak}</Text>
          <Text style={styles.statLabel}>Rekor Terbaik (Hari)</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Target size={24} color={Colors.dark.textSecondary} />
            <Text style={styles.statValue}>{totalChallenges}</Text>
            <Text style={styles.statLabel}>Tantangan</Text>
          </View>
          <View style={styles.statCard}>
            <RotateCcw size={24} color={Colors.dark.textSecondary} />
            <Text style={styles.statValue}>{totalAttempts}</Text>
            <Text style={styles.statLabel}>Total Reset</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <TrendingUp size={24} color={Colors.dark.success} />
          <Text style={[styles.statValue, { color: Colors.dark.success }]}>{totalDaysActive}</Text>
          <Text style={styles.statLabel}>Total Hari Aktif Berjuang</Text>
        </View>
      </View>

      {allAttempts.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Riwayat Reset Terbaru</Text>
          {allAttempts.map((attempt, index) => (
            <View key={attempt.id + index} style={styles.historyItem}>
              <View style={[styles.historyDot, { backgroundColor: attempt.color }]} />
              <View style={styles.historyContent}>
                <Text style={styles.historyChallenge}>{attempt.challengeName}</Text>
                <Text style={styles.historyMeta}>
                  {attempt.daysCompleted} hari • Berakhir {formatDate(attempt.endDate)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {challenges.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            Belum ada data statistik.{'\n'}Mulai tantangan pertamamu!
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginBottom: 28,
  },
  statsGrid: {
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  statCardLarge: {
    paddingVertical: 28,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '800' as const,
    color: Colors.dark.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  recentSection: {
    marginTop: 32,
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
  historyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  historyContent: {
    marginLeft: 12,
    flex: 1,
  },
  historyChallenge: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.dark.text,
  },
  historyMeta: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  emptyState: {
    marginTop: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
