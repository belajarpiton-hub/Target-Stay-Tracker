import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
import { useChallenges } from '@/contexts/ChallengeContext';
import ChallengeCard from '@/components/ChallengeCard';
import EmptyState from '@/components/EmptyState';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { challenges, isLoading } = useChallenges();

  const handleAddChallenge = () => {
    router.push('/add-challenge');
  };

  const handleChallengePress = (id: string) => {
    router.push(`/challenge/${id}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          challenges.length === 0 && styles.emptyContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Tetap Kuat 💪</Text>
          <Text style={styles.subtitle}>
            {challenges.length > 0 
              ? `${challenges.length} tantangan aktif`
              : 'Mulai tantangan pertamamu'
            }
          </Text>
        </View>

        {challenges.length === 0 ? (
          <EmptyState />
        ) : (
          <View style={styles.challengeList}>
            {challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onPress={() => handleChallengePress(challenge.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity 
        style={[styles.fab, { bottom: insets.bottom + 24 }]}
        onPress={handleAddChallenge}
        activeOpacity={0.8}
      >
        <Plus size={28} color={Colors.dark.background} strokeWidth={2.5} />
      </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  emptyContent: {
    flex: 1,
  },
  header: {
    marginBottom: 28,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  challengeList: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
