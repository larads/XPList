import React, { useEffect } from 'react';
import { Platform, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import type { Tabs } from 'expo-router';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { Bookmark, Compass, Home } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { AVATAR_PRESETS, COLORS } from '@/config/constants';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProfileStore } from '@/stores/useProfileStore';

type FloatingTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];
type TabRouteName = 'index' | 'search' | 'library' | 'profile';

const TABS: Record<TabRouteName, { label: string; Icon?: typeof Home; softFill?: boolean }> = {
  index: { label: 'Início', Icon: Home },
  search: { label: 'Explorar', Icon: Compass, softFill: true },
  library: { label: 'Lista', Icon: Bookmark },
  profile: { label: 'Você' },
};

const MARGIN = 16;
const PAD = 5;
const HEIGHT = 64;
const PILL_H = HEIGHT - PAD * 2;

export function FloatingTabBar({ state, emitter, navigateToTab, insets }: FloatingTabBarProps) {
  const { width: screenWidth } = useWindowDimensions();
  const avatarPresetId = useProfileStore((s) => s.profile?.avatarPreset);
  const avatarUri = useProfileStore((s) => s.profile?.avatarUri);
  const savedCount = useLibraryStore((s) => s.logs.length);

  const isGlass = isLiquidGlassAvailable();
  const routes = state.routes.filter((r) => r.name in TABS);
  const dockW = Math.max(screenWidth - MARGIN * 2, 240);
  const tabW = (dockW - PAD * 2) / Math.max(routes.length, 1);
  const activeKey = state.routes[state.index]?.key;
  const activeIdx = Math.max(routes.findIndex((r) => r.key === activeKey), 0);

  const offsetX = useSharedValue(activeIdx * tabW);
  useEffect(() => {
    offsetX.value = withSpring(activeIdx * tabW, { damping: 22, stiffness: 260, mass: 0.75 });
  }, [activeIdx, offsetX, tabW]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offsetX.value }] }));
  const avatar = AVATAR_PRESETS.find((p) => p.id === avatarPresetId) ?? AVATAR_PRESETS[0];

  const handlePress = (key: string, focused: boolean) => {
    const ev = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (focused || ev.defaultPrevented) return;
    Haptics.selectionAsync().catch(() => {});
    navigateToTab(key);
  };

  const dockContent = (
    <View style={{ width: dockW, height: HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: PAD }}>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: PAD,
            top: PAD,
            width: tabW,
            height: PILL_H,
            borderRadius: 999,
            backgroundColor: isGlass ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.14)',
          },
          pillStyle,
        ]}
      />

      {routes.map((route) => {
        const name = route.name as TabRouteName;
        const { label, Icon, softFill } = TABS[name];
        const focused = activeKey === route.key;
        const tint = focused ? '#FFFFFF' : 'rgba(248, 250, 252, 0.74)';

        return (
          <TouchableOpacity
            key={route.key}
            activeOpacity={0.72}
            onPress={() => handlePress(route.key, focused)}
            style={{ width: tabW, height: PILL_H, alignItems: 'center', justifyContent: 'center', borderRadius: 999 }}
          >
            {Icon ? (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Icon
                  size={21}
                  color={tint}
                  fill={focused ? (softFill ? 'rgba(255,255,255,0.2)' : '#FFFFFF') : 'transparent'}
                  strokeWidth={focused ? 2.3 : 1.85}
                />
                {name === 'library' && savedCount > 0 ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: -5,
                      right: -12,
                      minWidth: 18,
                      height: 18,
                      borderRadius: 9,
                      paddingHorizontal: 4,
                      backgroundColor: COLORS.accentEmerald,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1.5,
                      borderColor: 'rgba(12,15,32,0.85)',
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '800', color: '#fff' }}>
                      {savedCount > 99 ? '99+' : savedCount}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : (
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  overflow: 'hidden',
                  backgroundColor: avatar.bg,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: focused ? 2 : 1.5,
                  borderColor: focused ? '#fff' : 'rgba(255,255,255,0.45)',
                }}
              >
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={{ width: 26, height: 26 }} contentFit="cover" />
                ) : (
                  <Text style={{ fontSize: 13 }}>{avatar.emoji}</Text>
                )}
              </View>
            )}
            <Text numberOfLines={1} style={{ marginTop: 3, fontSize: 10.5, fontWeight: focused ? '700' : '500', color: tint }}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const shellStyle = {
    width: dockW,
    height: HEIGHT,
    borderRadius: 999,
    overflow: 'hidden' as const,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 20,
  };

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: MARGIN, right: MARGIN, bottom: Math.max(insets.bottom, 10), alignItems: 'center' }}>
      {isGlass ? (
        <GlassView glassEffectStyle="regular" colorScheme="dark" tintColor="rgba(16,19,40,0.28)" isInteractive style={shellStyle}>
          {dockContent}
        </GlassView>
      ) : (
        <View
          style={{
            ...shellStyle,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.22)',
            backgroundColor: Platform.OS === 'ios' ? 'rgba(18,21,44,0.62)' : 'rgba(18,21,44,0.94)',
            elevation: 16,
          }}
        >
          <BlurView intensity={70} tint="dark" style={{ width: dockW, height: HEIGHT }}>
            {dockContent}
          </BlurView>
        </View>
      )}
    </View>
  );
}
