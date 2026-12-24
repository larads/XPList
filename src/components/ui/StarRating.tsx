import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Star, StarHalf } from 'lucide-react-native';
import { COLORS } from '@/config/constants';
import { cn } from '@/utils/cn';

const STARS = [1, 2, 3, 4, 5] as const;

function StarGlyph({ filled, half, size }: { filled: boolean; half: boolean; size: number }) {
  if (filled) return <Star size={size} color={COLORS.accentGold} fill={COLORS.accentGold} />;
  if (half) {
    return (
      <View style={{ width: size, height: size }}>
        <Star size={size} color="rgba(255,255,255,0.22)" fill="transparent" style={{ position: 'absolute' }} />
        <StarHalf size={size} color={COLORS.accentGold} fill={COLORS.accentGold} />
      </View>
    );
  }
  return <Star size={size} color="rgba(255,255,255,0.22)" fill="transparent" />;
}

export function StarRatingDisplay({
  rating,
  size = 13,
  showValue = true,
  className,
}: {
  rating: number | null;
  size?: number;
  showValue?: boolean;
  className?: string;
}) {
  if (!rating || rating <= 0) return null;

  return (
    <View className={cn('flex-row items-center', className)}>
      <View className="flex-row items-center gap-0.5">
        {STARS.map((idx) => (
          <StarGlyph key={idx} size={size} filled={rating >= idx} half={rating < idx && rating >= idx - 0.5} />
        ))}
      </View>
      {showValue ? <Text className="ml-1.5 text-xs font-bold text-accent-gold">{rating.toFixed(1)}</Text> : null}
    </View>
  );
}

const nextStarValue = (current: number, star: number): number | null =>
  current === star ? star - 0.5 : current === star - 0.5 ? (star === 1 ? null : star - 1) : star;

export function StarRatingInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (rating: number | null) => void;
}) {
  const current = value ?? 0;

  return (
    <View className="items-center">
      <View className="flex-row items-center gap-2">
        {STARS.map((idx) => (
          <Pressable key={idx} onPress={() => onChange(nextStarValue(current, idx))} className="p-1.5" hitSlop={6}>
            <StarGlyph size={32} filled={current >= idx} half={current < idx && current >= idx - 0.5} />
          </Pressable>
        ))}
      </View>
      <View className="mt-2 flex-row items-center gap-3">
        <Text className="text-xs font-medium text-ink-secondary">
          {current > 0
            ? `Nota ${current.toFixed(1)} / 5.0 (toque novamente para meia estrela)`
            : 'Toque nas estrelas para avaliar'}
        </Text>
        {current > 0 ? (
          <Pressable onPress={() => onChange(null)}>
            <Text className="text-xs font-semibold text-accent-rose">Limpar</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
