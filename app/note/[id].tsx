import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useNoteStore } from '@/stores/noteStore';
import { colors } from '@/constants/colors';
import { Save } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

import { useAuth } from '@/hooks/useAuth';
import { useAutoLock } from '@/hooks/useAutoLock';

import {
  GestureHandlerRootView,
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { notes, updateNote } = useNoteStore();
  const { isAuthenticated, logout } = useAuth();
  const { handleUserActivity } = useAutoLock({ onLock: logout, isAuthenticated });

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Load note data
  useEffect(() => {
    const note = notes.find(n => n.id === id);
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [id, notes]);

  // Save note
  const handleSave = async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      await updateNote(id, title, content);
      router.back();
    } catch (error) {
      console.error('Failed to save note:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const tapGesture = Gesture.Tap().onStart(() => {
    handleUserActivity();
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GestureDetector gesture={tapGesture}>
        <SafeAreaView style={styles.safeArea}>
          <Stack.Screen
            options={{
              headerBackVisible: true,
              headerTitle: 'Note',
              headerRight: () => (
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  <Save size={20} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>
                    {isSaving ? 'Saving...' : 'Save'}
                  </Text>
                </TouchableOpacity>
              ),
            }}
          />

          <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={100}
          >
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollViewContent}
              keyboardShouldPersistTaps="handled"
            >
              <TextInput
                style={styles.titleInput}
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  handleUserActivity();
                }}
                placeholder="Title"
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.primary}
                autoCapitalize="sentences"
                maxLength={100}
              />

              <TextInput
                style={styles.contentInput}
                value={content}
                onChangeText={(text) => {
                  setContent(text);
                  handleUserActivity();
                }}
                placeholder="Start typing your secure note..."
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.primary}
                multiline
                textAlignVertical="top"
                autoCapitalize="sentences"
              />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  scrollViewContent: {
    paddingBottom: Platform.OS === 'android' ? 80 : 40,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    padding: 0,
  },
  contentInput: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    minHeight: 300,
    padding: 0,
  },
});
