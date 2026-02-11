import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Challenge, Attempt } from '@/types/challenge';

const STORAGE_KEY = 'streak_challenges';

const loadChallenges = async (): Promise<Challenge[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.log('Error loading challenges:', error);
    return [];
  }
};

const saveChallenges = async (challenges: Challenge[]): Promise<Challenge[]> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(challenges));
    return challenges;
  } catch (error) {
    console.log('Error saving challenges:', error);
    throw error;
  }
};

export const [ChallengeProvider, useChallenges] = createContextHook(() => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['challenges'],
    queryFn: loadChallenges,
  });

  const saveMutation = useMutation({
    mutationFn: saveChallenges,
    onSuccess: (data) => {
      queryClient.setQueryData(['challenges'], data);
    },
  });

  useEffect(() => {
    if (query.data) {
      setChallenges(query.data);
    }
  }, [query.data]);

  const addChallenge = useCallback((challenge: Omit<Challenge, 'id' | 'attempts' | 'bestStreak' | 'isActive'>) => {
    const newChallenge: Challenge = {
      ...challenge,
      id: Date.now().toString(),
      isActive: true,
      attempts: [],
      bestStreak: 0,
    };
    const updated = [...challenges, newChallenge];
    setChallenges(updated);
    saveMutation.mutate(updated);
    console.log('Challenge added:', newChallenge.name);
  }, [challenges, saveMutation]);

  const resetChallenge = useCallback((challengeId: string) => {
    const updated = challenges.map((c) => {
      if (c.id === challengeId) {
        const startDate = new Date(c.startDate);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - startDate.getTime());
        const daysCompleted = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        const newAttempt: Attempt = {
          id: Date.now().toString(),
          startDate: c.startDate,
          endDate: new Date().toISOString(),
          daysCompleted,
        };

        const newBestStreak = Math.max(c.bestStreak, daysCompleted);

        console.log('Challenge reset:', c.name, 'Days completed:', daysCompleted);

        return {
          ...c,
          startDate: new Date().toISOString(),
          attempts: [newAttempt, ...c.attempts],
          bestStreak: newBestStreak,
        };
      }
      return c;
    });
    setChallenges(updated);
    saveMutation.mutate(updated);
  }, [challenges, saveMutation]);

  const deleteChallenge = useCallback((challengeId: string) => {
    const updated = challenges.filter((c) => c.id !== challengeId);
    setChallenges(updated);
    saveMutation.mutate(updated);
    console.log('Challenge deleted:', challengeId);
  }, [challenges, saveMutation]);

  const getChallengeById = useCallback((id: string) => {
    return challenges.find((c) => c.id === id);
  }, [challenges]);

  return {
    challenges,
    isLoading: query.isLoading,
    addChallenge,
    resetChallenge,
    deleteChallenge,
    getChallengeById,
  };
});

export function useActiveChallenge(id: string) {
  const { getChallengeById } = useChallenges();
  return useMemo(() => getChallengeById(id), [getChallengeById, id]);
}
