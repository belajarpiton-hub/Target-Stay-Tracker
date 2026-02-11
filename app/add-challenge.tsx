import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, 
  ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { 
  Film, Gamepad2, Cigarette, Coffee, Wine, Smartphone, 
  Pizza, ShoppingBag, Moon, Bed, Flame, Target, Check 
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useChallenges } from '@/contexts/ChallengeContext';
import { CHALLENGE_ICONS, CHALLENGE_COLORS } from '@/types/challenge';

const iconComponents: Record<string, React.ComponentType<any>> = {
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

export default function AddChallengeScreen() {
  const router = useRouter();
  const { addChallenge } = useChallenges();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('target');
  const [selectedColor, setSelectedColor] = useState(CHALLENGE_COLORS[0]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Nama tantangan tidak boleh kosong');
      return;
    }

    addChallenge({
      name: name.trim(),
      description: description.trim(),
      icon: selectedIcon,
      color: selectedColor,
      startDate: new Date().toISOString(),
    });

    console.log('New challenge created:', name);
    router.back();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Stack.Screen 
        options={{
          title: 'Tantangan Baru',
          headerStyle: { backgroundColor: Colors.dark.background },
          headerTintColor: Colors.dark.text,
          headerShadowVisible: false,
        }}
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Tantangan</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Tidak menonton film"
            placeholderTextColor={Colors.dark.textMuted}
            value={name}
            onChangeText={setName}
            maxLength={50}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Deskripsi (opsional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Alasan atau motivasi Anda..."
            placeholderTextColor={Colors.dark.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            maxLength={200}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pilih Ikon</Text>
          <View style={styles.iconGrid}>
            {CHALLENGE_ICONS.map((item) => {
              const IconComponent = iconComponents[item.icon] || Target;
              const isSelected = selectedIcon === item.icon;
              return (
                <TouchableOpacity
                  key={item.icon}
                  style={[
                    styles.iconOption,
                    isSelected && { 
                      borderColor: selectedColor,
                      backgroundColor: selectedColor + '20',
                    }
                  ]}
                  onPress={() => setSelectedIcon(item.icon)}
                >
                  <IconComponent 
                    size={24} 
                    color={isSelected ? selectedColor : Colors.dark.textSecondary} 
                  />
                  <Text style={[
                    styles.iconLabel,
                    isSelected && { color: selectedColor }
                  ]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pilih Warna</Text>
          <View style={styles.colorGrid}>
            {CHALLENGE_COLORS.map((color) => {
              const isSelected = selectedColor === color;
              return (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    isSelected && styles.colorSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {isSelected && (
                    <Check size={20} color="#fff" strokeWidth={3} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.previewContainer}>
          <Text style={styles.label}>Preview</Text>
          <View style={[styles.previewCard, { borderColor: selectedColor + '40' }]}>
            <View style={[styles.previewIcon, { backgroundColor: selectedColor + '20' }]}>
              {(() => {
                const IconComponent = iconComponents[selectedIcon] || Target;
                return <IconComponent size={28} color={selectedColor} />;
              })()}
            </View>
            <View style={styles.previewInfo}>
              <Text style={styles.previewName}>
                {name || 'Nama tantangan'}
              </Text>
              <Text style={styles.previewDesc}>
                {description || 'Deskripsi tantangan'}
              </Text>
            </View>
            <View style={styles.previewCounter}>
              <Text style={[styles.previewDays, { color: selectedColor }]}>0</Text>
              <Text style={styles.previewDaysLabel}>hari</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: selectedColor }]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Mulai Tantangan</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.dark.text,
    marginBottom: 12,
  },
  input: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  iconOption: {
    width: '23%',
    margin: '1%',
    aspectRatio: 1,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconLabel: {
    fontSize: 10,
    color: Colors.dark.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  previewContainer: {
    marginTop: 8,
  },
  previewCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  previewIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewInfo: {
    flex: 1,
    marginLeft: 16,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.dark.text,
    marginBottom: 4,
  },
  previewDesc: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  previewCounter: {
    alignItems: 'center',
  },
  previewDays: {
    fontSize: 32,
    fontWeight: '800' as const,
  },
  previewDaysLabel: {
    fontSize: 12,
    color: Colors.dark.textMuted,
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
  saveButton: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
