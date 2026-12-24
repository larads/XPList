import React from 'react';
import { View, type ViewProps } from 'react-native';
import { cn } from '@/utils/cn';

interface GlassCardProps extends ViewProps {
  className?: string;
  children: React.ReactNode;
}

export function GlassCard({ className, children, ...props }: GlassCardProps) {
  return (
    <View
      className={cn(
        'rounded-3xl border border-white/10 bg-surface/90',
        className,
      )}
      {...props}
    >
      {children}
    </View>
  );
}
