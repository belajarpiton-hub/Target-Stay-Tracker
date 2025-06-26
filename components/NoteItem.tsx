import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Trash2 } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { Note } from '@/utils/storage';

interface NoteItemProps {
  note: Note;
  onPress: (note: Note) => void;
  onDelete: (id: string) => void;
}

export const NoteItem: React.FC<NoteItemProps> = ({ note, onPress, onDelete }) => {
  const formattedDate = new Date(note.updatedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const confirmDeleteWithBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      Alert.alert(
        'Biometrik Tidak Tersedia',
        'Perangkat Anda tidak mendukung autentikasi biometrik.'
      );
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Konfirmasi Hapus Catatan',
      fallbackLabel: 'Gunakan Kata Sandi',
      disableDeviceFallback: true,
    });

    if (result.success) {
      onDelete(note.id);
    } else {
      Alert.alert('Gagal Autentikasi', 'Penghapusan dibatalkan.');
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(note)}
      activeOpacity={0.7}
    >
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {note.title || 'Untitled Note'}
        </Text>
        <Text style={styles.preview} numberOfLines={2}>
          {'**********' || 'No content'}
        </Text>
        <Text style={styles.date}>{formattedDate}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={confirmDeleteWithBiometrics}
        hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
      >
        <Trash2 size={18} color={colors.danger} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  preview: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  date: {
    fontSize: 12,
    color: colors.placeholder,
  },
  deleteButton: {
    justifyContent: 'center',
    paddingLeft: 12,
  },
});
