import React from 'react';
import { Pressable, Text } from 'react-native';
import { cn } from '@/utils/cn';

interface PillChipProps {
  label: string;
  active?: boolean;
  variant?: 'violet' | 'gold';
  count?: number;
  onPress: () => void;
  className?: string;
}

export function PillChip({
  label,
  active = false,
  variant = 'violet',
  count,
  onPress,
  className,
}: PillChipProps) {
  const activeBg =
    variant === 'gold'
      ? 'bg-accent-gold border-accent-gold'
      : 'bg-accent border-accent-bright';

  const activeText = variant === 'gold' ? 'text-canvas-deep font-bold' : 'text-white font-bold';

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'flex-row items-center rounded-full border px-4 py-2',
        active ? activeBg : 'border-white/10 bg-white/[0.06]',
        className,
      )}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
    >
      <Text
        className={cn(
          'text-xs tracking-wide',
          active ? activeText : 'font-medium text-ink-secondary',
        )}
      >
        {label}
      </Text>
      {count !== undefined && count > 0 ? (
        <Text
          className={cn(
            'ml-1.5 text-[11px] font-bold',
            active
              ? variant === 'gold'
                ? 'text-canvas-deep/75'
                : 'text-white/80'
              : 'text-ink-muted',
          )}
        >
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}
