import React from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Camera, Gamepad2, Image as ImageIcon, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AVATAR_PRESETS, COLORS, GAME_CATEGORIES } from '@/config/constants';
import { GamePosterImage } from '@/components/game/GamePosterImage';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { cn } from '@/utils/cn';
import { useOnboardingViewModel } from '@/viewmodels/useOnboardingViewModel';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GENRE_OPTIONS = GAME_CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.label);

/**
 * Welcome collage + quick profile setup inspired by Reference Image 2.
 */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const vm = useOnboardingViewModel();

  if (vm.step === 0) {
    const col1 = vm.collagePosters.slice(0, 3);
    const col2 = vm.collagePosters.slice(3, 6);
    const col3 = vm.collagePosters.slice(6, 9);
    const cardWidth = Math.floor((SCREEN_WIDTH + 40) / 3) - 10;

    return (
      <View className="flex-1 bg-canvas-deep">
        {/* Diagonal tilted game poster wall */}
        <View className="flex-1 overflow-hidden">
          <View
            className="flex-row justify-center gap-3"
            style={{
              transform: [{ rotate: '-10deg' }, { translateY: -36 }],
              width: SCREEN_WIDTH + 60,
              marginLeft: -30,
            }}
          >
            {[col1, col2, col3].map((col, colIndex) => (
              <View
                key={colIndex}
                className="gap-3"
                style={{ marginTop: colIndex === 1 ? -32 : colIndex === 2 ? 20 : 0 }}
              >
                {col.map((poster) => (
                  <View
                    key={poster.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-surface"
                    style={{ width: cardWidth, height: Math.round(cardWidth * 1.42) }}
                  >
                    <GamePosterImage
                      steamAppId={poster.id}
                      primaryUrl={poster.posterUrl}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>

          <LinearGradient
            colors={['rgba(6,7,16,0.18)', 'rgba(9,11,22,0.85)', COLORS.canvas]}
            locations={[0, 0.52, 0.86]}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          />
        </View>

        {/* Glass Welcome Sheet */}
        <View
          className="mx-4 rounded-[32px] border border-white/12 bg-surface/95 px-6 pb-6 pt-7"
          style={{ marginBottom: Math.max(insets.bottom + 8, 24) }}
        >
          <View className="mb-3 self-center flex-row items-center gap-1.5 rounded-full border border-accent/40 bg-accent/20 px-3.5 py-1.5">
            <Gamepad2 size={14} color={COLORS.accentBright} />
            <Text className="text-xs font-extrabold tracking-widest text-accent-bright">
              XPLIST
            </Text>
          </View>

          <Text className="text-center text-3xl font-black leading-9 tracking-tight text-ink-primary">
            Seu Diário Gamer{'\n'}Começa Aqui
          </Text>

          <Text className="mt-3 text-center text-sm leading-5 text-ink-secondary">
            Explore o catálogo da Steam, assista trailers, avalie com estrelas e monte sua vitrine
            pessoal de jogos — 100% offline-first.
          </Text>

          <Pressable
            onPress={vm.onNextStep}
            className="mt-6 flex-row items-center justify-center gap-2 rounded-full bg-accent-gold py-4"
            style={({ pressed }) => ({ opacity: pressed ? 0.88 : 1 })}
          >
            <Gamepad2 size={16} color={COLORS.canvasDeep} />
            <Text className="text-sm font-black tracking-wide text-canvas-deep">
              Criar Meu Perfil
            </Text>
          </Pressable>

          <Pressable
            onPress={vm.onSkipOnboarding}
            className="mt-3 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] py-3.5"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-xs font-bold text-ink-secondary">Explorar Agora</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-canvas"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 22,
          paddingBottom: Math.max(insets.bottom + 24, 36),
        }}
      >
        <Pressable
          onPress={vm.onBackStep}
          className="h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-surface"
        >
          <ArrowLeft size={18} color="#fff" />
        </Pressable>

        <Text className="mt-6 text-xs font-bold uppercase tracking-widest text-accent-bright">
          Identidade Gamer
        </Text>
        <Text className="mt-1 text-3xl font-black text-ink-primary">Monte seu Perfil</Text>
        <Text className="mt-2 text-sm leading-5 text-ink-secondary">
          Tudo fica salvo localmente no seu dispositivo e pode ser editado quando quiser.
        </Text>

        {/* Photo Picker + Avatar Presets */}
        <View className="mt-6 items-center rounded-3xl border border-white/10 bg-surface/80 p-5">
          <AvatarBadge presetId={vm.avatarPreset} avatarUri={vm.avatarUri} size="xl" />
          <View className="mt-4 flex-row items-center gap-2.5">
            <Pressable
              onPress={() => void vm.onPickAvatarFrom('gallery')}
              className="flex-row items-center gap-1.5 rounded-full bg-accent px-4 py-2.5"
            >
              <ImageIcon size={14} color="#fff" />
              <Text className="text-xs font-bold text-white">Galeria</Text>
            </Pressable>
            <Pressable
              onPress={() => void vm.onPickAvatarFrom('camera')}
              className="flex-row items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5"
            >
              <Camera size={14} color="#fff" />
              <Text className="text-xs font-bold text-white">Câmera</Text>
            </Pressable>
            {vm.avatarUri ? (
              <Pressable
                onPress={vm.onRemoveAvatar}
                className="h-9 w-9 items-center justify-center rounded-full border border-accent-rose/40 bg-accent-rose/15"
              >
                <Trash2 size={14} color={COLORS.accentRose} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Text className="mb-3 mt-5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
          Ou escolha um Avatar
        </Text>
        <View className="flex-row flex-wrap gap-3">
          {AVATAR_PRESETS.map((preset) => {
            const active = !vm.avatarUri && vm.avatarPreset === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => {
                  vm.setAvatarPreset(preset.id);
                  if (vm.avatarUri) vm.onRemoveAvatar();
                }}
                className={cn(
                  'h-12 w-12 items-center justify-center rounded-full border-2',
                  active ? 'border-accent-gold' : 'border-transparent',
                )}
                style={{ backgroundColor: preset.bg }}
              >
                <Text className="text-xl">{preset.emoji}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Inputs */}
        <View className="mt-6">
          <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Como quer ser chamado?
          </Text>
          <TextInput
            value={vm.displayName}
            onChangeText={vm.setDisplayName}
            placeholder="Ex: Mariana"
            placeholderTextColor={COLORS.inkMuted}
            className="rounded-2xl border border-white/10 bg-surface px-4 py-3.5 text-sm font-semibold text-ink-primary"
          />
        </View>

        <View className="mt-4">
          <Text className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Seu @username
          </Text>
          <TextInput
            value={vm.username}
            onChangeText={vm.setUsername}
            autoCapitalize="none"
            placeholder="Ex: marianagg"
            placeholderTextColor={COLORS.inkMuted}
            className="rounded-2xl border border-white/10 bg-surface px-4 py-3.5 text-sm font-semibold text-ink-primary"
          />
        </View>

        {/* Favorite Genres */}
        <Text className="mb-2.5 mt-6 text-xs font-bold uppercase tracking-wider text-ink-secondary">
          Gêneros que você curte (até 4)
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {GENRE_OPTIONS.map((genre) => {
            const active = vm.favoriteGenres.includes(genre);
            return (
              <Pressable
                key={genre}
                onPress={() => vm.onToggleGenre(genre)}
                className={cn(
                  'rounded-full border px-4 py-2',
                  active
                    ? 'border-accent-bright bg-accent'
                    : 'border-white/10 bg-white/[0.05]',
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-bold',
                    active ? 'text-white' : 'text-ink-secondary',
                  )}
                >
                  {genre}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={vm.onFinishOnboarding}
          disabled={vm.isSaving}
          className="mt-8 items-center justify-center rounded-full bg-accent-gold py-4"
          style={({ pressed }) => ({ opacity: pressed || vm.isSaving ? 0.85 : 1 })}
        >
          <Text className="text-sm font-black tracking-wide text-canvas-deep">
            {vm.isSaving ? 'Preparando...' : 'Entrar no XPList'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
