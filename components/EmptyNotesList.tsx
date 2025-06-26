import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FileText } from 'lucide-react-native';
import { colors } from '@/constants/colors';

export const EmptyNotesList: React.FC = () => {
  return (
    <View style={styles.container}>
      <FileText size={64} color={colors.secondary} style={styles.icon} />
      <Text style={styles.title}>No Notes Yet</Text>
      <Text style={styles.subtitle}>
        Tap the + button to create your first secure note
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  icon: {
    marginBottom: 16,
    opacity: 0.7,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 250,
  },
});