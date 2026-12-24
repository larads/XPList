import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { BADGE_COLORS, COLORS } from '@/config/constants';

interface CreateListModalProps {
  visible: boolean;
  isSaving: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, accentColor: string) => void;
}

export function CreateListModal({
  visible,
  isSaving,
  onClose,
  onCreate,
}: CreateListModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState<string>(BADGE_COLORS[0]);

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim(), accentColor);
    setName('');
    setDescription('');
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 items-center justify-center bg-black/75 px-5"
      >
        <View className="w-full rounded-[28px] border border-white/15 bg-canvas-indigo p-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-black text-ink-primary">Nova Lista Personalizada</Text>
            <Pressable
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-white/10"
            >
              <X size={16} color="#fff" />
            </Pressable>
          </View>

          <View className="mt-5">
            <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Nome da Lista
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ex: Top RPGs da Vida, Platinados..."
              placeholderTextColor={COLORS.inkMuted}
              className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm font-semibold text-ink-primary"
            />
          </View>

          <View className="mt-4">
            <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Descrição (opcional)
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Jogos que marcaram época..."
              placeholderTextColor={COLORS.inkMuted}
              className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm text-ink-primary"
            />
          </View>

          <View className="mt-4">
            <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Cor de Destaque
            </Text>
            <View className="flex-row items-center gap-3">
              {BADGE_COLORS.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setAccentColor(color)}
                  className="h-8 w-8 rounded-full"
                  style={{
                    backgroundColor: color,
                    borderWidth: accentColor === color ? 3 : 0,
                    borderColor: '#fff',
                  }}
                />
              ))}
            </View>
          </View>

          <Pressable
            onPress={handleCreate}
            disabled={!name.trim() || isSaving}
            className="mt-6 items-center justify-center rounded-2xl bg-accent py-3.5"
            style={{ opacity: !name.trim() || isSaving ? 0.5 : 1 }}
          >
            <Text className="text-sm font-extrabold text-white">Criar Lista</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
