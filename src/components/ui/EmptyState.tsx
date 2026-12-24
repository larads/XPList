import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <View
      className={cn(
        'items-center justify-center rounded-3xl border border-white/10 bg-surface/60 px-6 py-10',
        className,
      )}
    >
      <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-accent/15">
        {icon}
      </View>
      <Text className="text-center text-base font-bold text-ink-primary">{title}</Text>
      <Text className="mt-1.5 text-center text-xs leading-5 text-ink-secondary">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          className="mt-5 rounded-full bg-accent px-6 py-2.5"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text className="text-xs font-bold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
