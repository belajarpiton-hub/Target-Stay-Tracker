import { Buffer } from 'buffer';

if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}

import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  TextInput,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { Plus, Settings, ChevronDown } from 'lucide-react-native';
import { useNoteStore } from '@/stores/noteStore';
import { NoteItem } from '@/components/NoteItem';
import { EmptyNotesList } from '@/components/EmptyNotesList';
import { colors } from '@/constants/colors';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication'; // Tambahkan import ini
import { Alert } from 'react-native';

import 'react-native-gesture-handler';




type SortOption = 'newest' | 'oldest' | 'az' | 'za';

export default function NotesScreen() {
  const router = useRouter();
  const { notes, fetchNotes, deleteNote } = useNoteStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleNotePress = async (note: any) => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        alert('Perangkat ini tidak mendukung autentikasi biometrik.');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verifikasi untuk membuka Catatan',
        disableDeviceFallback: true, // Nonaktifkan fallback ke PIN (iOS only)
      });

      if (result.success) {
        router.push(`/note/${note.id}`);
      } //else {
        //Alert.alert('Gagal Autentikasi', 'Sidik jari tidak dikenali.');
      //}
    } catch (error) {
      console.error('Fingerprint auth error:', error);
      alert('Terjadi kesalahan saat autentikasi.');
    }
  };

  const handleNewNote = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push('/note/new');
  };

  const handleSettings = async () => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert('Autentikasi gagal', 'Perangkat tidak mendukung atau belum mendaftarkan sidik jari.');
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Verifikasi untuk masuk ke Pengaturan',
      disableDeviceFallback: true, // Nonaktifkan fallback ke PIN (iOS only)
    });

    if (result.success) {
      router.push('/settings');
    } //else {
      //Alert.alert('Gagal Autentikasi', 'Sidik jari tidak dikenali.');
    //}
  };

  const handleDeleteNote = async (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    await deleteNote(id);
  };

  const filteredAndSortedNotes = useMemo(() => {
    const filtered = notes.filter((note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const sorted = [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'az':
          return a.title.localeCompare(b.title);
        case 'za':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return sorted;
  }, [notes, searchQuery, sortOption]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={handleSettings}
            >
              <Settings size={24} color={colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Pencarian */}
          <TextInput
            placeholder="Cari catatan..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
            placeholderTextColor="#888"
          />

          {/* Tombol Urutan */}
          <TouchableOpacity
            onPress={() => setShowSortMenu(!showSortMenu)}
            style={styles.sortToggle}
          >
            <Text style={styles.sortText}>Urut: {sortOption.toUpperCase()}</Text>
            <ChevronDown size={18} color={colors.primary} />
          </TouchableOpacity>

          {/* Menu Dropdown Sort */}
          {showSortMenu && (
            <View style={styles.sortMenu}>
              {(['newest', 'oldest', 'az', 'za'] as SortOption[]).map((option) => (
                <TouchableOpacity
                  key={option}
                  onPress={() => {
                    setSortOption(option);
                    setShowSortMenu(false);
                  }}
                  style={styles.sortItem}
                >
                  <Text
                    style={{
                      color: sortOption === option ? colors.primary : '#333',
                      fontWeight: sortOption === option ? 'bold' : 'normal',
                    }}
                  >
                    {option === 'newest'
                      ? 'Terbaru'
                      : option === 'oldest'
                      ? 'Terlama'
                      : option === 'az'
                      ? 'A - Z'
                      : 'Z - A'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <FlatList
            data={filteredAndSortedNotes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <NoteItem
                note={item}
                onPress={handleNotePress}
                onDelete={handleDeleteNote}
              />
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<EmptyNotesList />}
          />

          <TouchableOpacity
            style={styles.fab}
            onPress={handleNewNote}
            activeOpacity={0.8}
          >
            <Plus size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </>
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
    paddingHorizontal: 16,
  },
  settingsButton: {
    padding: 8,
    marginRight: 8,
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 8,
    color: '#000',
  },
  sortToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  sortText: {
    marginRight: 4,
    color: colors.primary,
    fontWeight: 'bold',
  },
  sortMenu: {
    backgroundColor: '#FFF',
    borderRadius: 6,
    padding: 8,
    borderColor: '#CCC',
    borderWidth: 1,
    marginBottom: 8,
  },
  sortItem: {
    paddingVertical: 4,
  },
  listContent: {
    paddingBottom: Platform.OS === 'android' ? 100 : 80,
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'android' ? 32 : 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

