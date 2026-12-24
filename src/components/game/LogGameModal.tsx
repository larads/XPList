import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Heart, Trash2, Trophy, X } from 'lucide-react-native';
import {
  COLORS,
  GAME_PLATFORMS,
  GAME_STATUS_META,
  GAME_STATUS_ORDER,
  type GameStatusKey,
} from '@/config/constants';
import type { GameLogWithGame, LogGameInput } from '@/models/library.model';
import { StarRatingInput } from '@/components/ui/StarRating';
import { cn } from '@/utils/cn';

interface LogGameModalProps {
  visible: boolean;
  steamAppId: number;
  gameName: string;
  existingLog: GameLogWithGame | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (input: LogGameInput) => void;
  onDelete?: () => void;
}

/**
 * Letterboxd-style game logging, half-star rating, review, and profile showcase modal.
 */
export function LogGameModal({
  visible,
  steamAppId,
  gameName,
  existingLog,
  isSaving,
  onClose,
  onSave,
  onDelete,
}: LogGameModalProps) {
  const [status, setStatus] = useState<GameStatusKey>('playing');
  const [rating, setRating] = useState<number | null>(null);
  const [review, setReview] = useState('');
  const [hoursText, setHoursText] = useState('');
  const [platform, setPlatform] = useState<string>('PC');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isShowcased, setIsShowcased] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setStatus(existingLog?.status ?? 'playing');
    setRating(existingLog?.rating ?? null);
    setReview(existingLog?.review ?? '');
    setHoursText(
      existingLog?.hoursPlayed !== null && existingLog?.hoursPlayed !== undefined
        ? String(existingLog.hoursPlayed)
        : '',
    );
    setPlatform(existingLog?.platform ?? 'PC');
    setIsFavorite(existingLog?.isFavorite ?? false);
    setIsShowcased(existingLog?.isShowcased ?? false);
  }, [existingLog, visible]);

  const handleSubmit = () => {
    const parsedHours = hoursText.trim()
      ? Number.parseFloat(hoursText.replace(',', '.'))
      : null;

    onSave({
      steamAppId,
      status,
      rating,
      review: review.trim() || null,
      hoursPlayed: parsedHours !== null && Number.isFinite(parsedHours) ? parsedHours : null,
      platform,
      isFavorite: isFavorite || isShowcased,
      isShowcased,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/75"
      >
        <View className="max-h-[90%] rounded-t-[32px] border-t border-white/15 bg-canvas-indigo">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-white/10 px-6 pb-4 pt-5">
            <View className="mr-4 flex-1">
              <Text className="text-[11px] font-bold uppercase tracking-widest text-accent-bright">
                {existingLog ? 'Editar no Diário' : 'Registrar no XPList'}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 text-lg font-black text-ink-primary">
                {gameName}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-white/10"
            >
              <X size={18} color="#fff" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
          >
            {/* Status */}
            <Text className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Status
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {GAME_STATUS_ORDER.map((key) => {
                const meta = GAME_STATUS_META[key];
                const active = status === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setStatus(key)}
                    className={cn(
                      'rounded-full border px-4 py-2',
                      active ? 'border-transparent' : 'border-white/10 bg-white/[0.05]',
                    )}
                    style={active ? { backgroundColor: meta.color } : undefined}
                  >
                    <Text
                      className={cn(
                        'text-xs font-bold',
                        active ? 'text-canvas-deep' : 'text-ink-secondary',
                      )}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Half-Star Rating */}
            <View className="mt-6 rounded-3xl border border-white/10 bg-surface/80 py-5">
              <Text className="mb-3 text-center text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Sua Avaliação
              </Text>
              <StarRatingInput value={rating} onChange={setRating} />
            </View>

            {/* Showcase & Favorite toggles */}
            <View className="mt-5 gap-3">
              <View className="flex-row items-center justify-between rounded-2xl border border-accent/35 bg-accent/15 px-4 py-3.5">
                <View className="mr-3 flex-1 flex-row items-center gap-3">
                  <Trophy size={18} color={COLORS.accentGold} />
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-ink-primary">
                      Exibir na Vitrine do Perfil
                    </Text>
                    <Text className="text-[11px] text-ink-secondary">
                      Coloca este jogo em destaque na sua página de perfil
                    </Text>
                  </View>
                </View>
                <Switch
                  value={isShowcased}
                  onValueChange={(val) => {
                    setIsShowcased(val);
                    if (val) setIsFavorite(true);
                  }}
                  trackColor={{ false: '#2A2F54', true: COLORS.accent }}
                  thumbColor="#fff"
                />
              </View>

              <View className="flex-row items-center justify-between rounded-2xl border border-white/10 bg-surface/80 px-4 py-3.5">
                <View className="mr-3 flex-1 flex-row items-center gap-3">
                  <Heart
                    size={18}
                    color={COLORS.accentPink}
                    fill={isFavorite ? COLORS.accentPink : 'transparent'}
                  />
                  <Text className="text-sm font-bold text-ink-primary">Marcar como Favorito</Text>
                </View>
                <Switch
                  value={isFavorite}
                  onValueChange={setIsFavorite}
                  trackColor={{ false: '#2A2F54', true: COLORS.accentPink }}
                  thumbColor="#fff"
                />
              </View>
            </View>

            {/* Platform & Hours */}
            <Text className="mb-2.5 mt-6 text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Plataforma
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {GAME_PLATFORMS.map((plat) => {
                const active = platform === plat;
                return (
                  <Pressable
                    key={plat}
                    onPress={() => setPlatform(plat)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5',
                      active
                        ? 'border-accent-bright bg-accent'
                        : 'border-white/10 bg-white/[0.05]',
                    )}
                  >
                    <Text
                      className={cn(
                        'text-xs font-semibold',
                        active ? 'text-white' : 'text-ink-secondary',
                      )}
                    >
                      {plat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-5">
              <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Horas Jogadas (opcional)
              </Text>
              <TextInput
                value={hoursText}
                onChangeText={setHoursText}
                placeholder="Ex: 42"
                placeholderTextColor={COLORS.inkMuted}
                keyboardType="decimal-pad"
                className="rounded-2xl border border-white/10 bg-surface px-4 py-3 text-sm font-semibold text-ink-primary"
              />
            </View>

            {/* Review */}
            <View className="mt-5">
              <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Sua Review / Notas do Diário
              </Text>
              <TextInput
                value={review}
                onChangeText={setReview}
                placeholder="O que você achou da história, gameplay, trilha sonora..."
                placeholderTextColor={COLORS.inkMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="min-h-[110px] rounded-2xl border border-white/10 bg-surface px-4 py-3.5 text-sm leading-5 text-ink-primary"
              />
            </View>

            {/* Actions */}
            <View className="mt-6 flex-row items-center gap-3">
              {existingLog && onDelete ? (
                <Pressable
                  onPress={onDelete}
                  className="h-13 w-13 items-center justify-center rounded-2xl border border-accent-rose/40 bg-accent-rose/15 p-3.5"
                >
                  <Trash2 size={20} color={COLORS.accentRose} />
                </Pressable>
              ) : null}

              <Pressable
                onPress={handleSubmit}
                disabled={isSaving}
                className="flex-1 items-center justify-center rounded-2xl bg-accent-gold py-4"
                style={({ pressed }) => ({ opacity: pressed || isSaving ? 0.85 : 1 })}
              >
                <Text className="text-sm font-black tracking-wide text-canvas-deep">
                  {isSaving ? 'Salvando...' : existingLog ? 'Atualizar Registro' : 'Salvar no Perfil'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
