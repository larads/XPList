import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Camera, Image as ImageIcon, Trash2, X } from 'lucide-react-native';
import { AVATAR_PRESETS, COLORS, GAME_CATEGORIES } from '@/config/constants';
import type { UpdateProfileInput, UserProfile } from '@/models/profile.model';
import { avatarStorageService, type AvatarSource } from '@/services/media/avatarStorage.service';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { cn } from '@/utils/cn';

interface EditProfileModalProps {
  visible: boolean;
  profile: UserProfile | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (input: UpdateProfileInput) => void;
}

const GENRE_OPTIONS = GAME_CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.label);

export function EditProfileModal({
  visible,
  profile,
  isSaving,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [avatarPreset, setAvatarPreset] = useState('cyber');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);

  useEffect(() => {
    if (!visible || !profile) return;
    setDisplayName(profile.displayName);
    setUsername(profile.username);
    setBio(profile.bio);
    setLocation(profile.location);
    setAvatarPreset(profile.avatarPreset);
    setAvatarUri(profile.avatarUri);
    setFavoriteGenres(profile.favoriteGenres);
  }, [profile, visible]);

  const pickPhoto = async (source: AvatarSource) => {
    const persisted = await avatarStorageService.pickAndPersist(source, avatarUri);
    if (persisted) setAvatarUri(persisted);
  };

  const removePhoto = () => {
    avatarStorageService.removeFile(avatarUri);
    setAvatarUri(null);
  };

  const toggleGenre = (genre: string) =>
    setFavoriteGenres((prev) =>
      prev.includes(genre)
        ? prev.length > 1
          ? prev.filter((g) => g !== genre)
          : prev
        : [...prev.slice(-3), genre],
    );

  const handleSave = () =>
    onSave({ displayName, username, bio, location, avatarPreset, avatarUri, favoriteGenres });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-end bg-black/75">
        <View className="max-h-[92%] rounded-t-[32px] border-t border-white/15 bg-canvas-indigo">
          <View className="flex-row items-center justify-between border-b border-white/10 px-6 pb-4 pt-5">
            <View>
              <Text className="text-[11px] font-bold uppercase tracking-widest text-accent-bright">Personalizar</Text>
              <Text className="mt-0.5 text-lg font-black text-ink-primary">Editar Perfil</Text>
            </View>
            <Pressable onPress={onClose} className="h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <X size={18} color="#fff" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 36 }}>
            {/* Live Photo Preview + Gallery / Camera Buttons */}
            <View className="items-center rounded-3xl border border-white/10 bg-surface/80 p-5">
              <AvatarBadge presetId={avatarPreset} avatarUri={avatarUri} size="xl" />

              <View className="mt-4 flex-row items-center gap-2.5">
                <Pressable
                  onPress={() => void pickPhoto('gallery')}
                  className="flex-row items-center gap-1.5 rounded-full bg-accent px-4 py-2.5"
                >
                  <ImageIcon size={14} color="#fff" />
                  <Text className="text-xs font-bold text-white">Galeria</Text>
                </Pressable>

                <Pressable
                  onPress={() => void pickPhoto('camera')}
                  className="flex-row items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5"
                >
                  <Camera size={14} color="#fff" />
                  <Text className="text-xs font-bold text-white">Câmera</Text>
                </Pressable>

                {avatarUri ? (
                  <Pressable
                    onPress={removePhoto}
                    className="h-9 w-9 items-center justify-center rounded-full border border-accent-rose/40 bg-accent-rose/15"
                  >
                    <Trash2 size={14} color={COLORS.accentRose} />
                  </Pressable>
                ) : null}
              </View>
            </View>

            <Text className="mb-2.5 mt-5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Ou escolha um Avatar
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {AVATAR_PRESETS.map((preset) => (
                <Pressable
                  key={preset.id}
                  onPress={() => {
                    setAvatarPreset(preset.id);
                    if (avatarUri) removePhoto();
                  }}
                  className={cn(
                    'h-12 w-12 items-center justify-center rounded-full border-2',
                    !avatarUri && avatarPreset === preset.id ? 'border-accent-gold' : 'border-transparent',
                  )}
                  style={{ backgroundColor: preset.bg }}
                >
                  <Text className="text-xl">{preset.emoji}</Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-5">
              <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">Nome</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Seu nome"
                placeholderTextColor={COLORS.inkMuted}
                className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm font-semibold text-ink-primary"
              />
            </View>

            <View className="mt-4">
              <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">Username</Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                placeholder="player1"
                placeholderTextColor={COLORS.inkMuted}
                className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm font-semibold text-ink-primary"
              />
            </View>

            <View className="mt-4">
              <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">Localização</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="Ex: São Paulo, Brasil"
                placeholderTextColor={COLORS.inkMuted}
                className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm font-semibold text-ink-primary"
              />
            </View>

            <View className="mt-4">
              <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">Bio</Text>
              <TextInput
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                placeholder="Conte que tipo de jogos você ama..."
                placeholderTextColor={COLORS.inkMuted}
                className="min-h-[84px] rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm text-ink-primary"
              />
            </View>

            <Text className="mb-2.5 mt-5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Gêneros Favoritos (até 4)
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {GENRE_OPTIONS.map((genre) => {
                const active = favoriteGenres.includes(genre);
                return (
                  <Pressable
                    key={genre}
                    onPress={() => toggleGenre(genre)}
                    className={cn('rounded-full border px-3.5 py-2', active ? 'border-accent-bright bg-accent' : 'border-white/10 bg-white/[0.05]')}
                  >
                    <Text className={cn('text-xs font-bold', active ? 'text-white' : 'text-ink-secondary')}>{genre}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              className="mt-7 items-center justify-center rounded-2xl bg-accent-gold py-4"
              style={({ pressed }) => ({ opacity: pressed || isSaving ? 0.85 : 1 })}
            >
              <Text className="text-sm font-black text-canvas-deep">{isSaving ? 'Salvando...' : 'Salvar Perfil'}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
