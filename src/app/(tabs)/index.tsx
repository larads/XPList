import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Flame, Gamepad2, Search, Tag } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/config/constants';
import { FeaturedSpotlightCard } from '@/components/game/FeaturedSpotlightCard';
import { GameListRow } from '@/components/game/GameListRow';
import { GamePosterCard } from '@/components/game/GamePosterCard';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { PillChip } from '@/components/ui/PillChip';
import { useHomeViewModel } from '@/viewmodels/useHomeViewModel';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SPOTLIGHT_WIDTH = SCREEN_WIDTH - 48;

/**
 * Home / Discover View inspired by Reference Images 1 & 2.
 */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const vm = useHomeViewModel();

  return (
    <View className="flex-1 bg-canvas">
      {/* Subtle Midnight Neon radial-like top glow */}
      <LinearGradient
        colors={['rgba(108, 92, 231, 0.24)', 'rgba(17, 20, 40, 0.1)', 'transparent']}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 300,
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={vm.isRefreshing}
            onRefresh={vm.onRefresh}
            tintColor={COLORS.accentGold}
          />
        }
        contentContainerStyle={{
          paddingTop: insets.top + 10,
          paddingBottom: insets.bottom + 110,
        }}
      >
        {/* Top Bar (Image 1 style) */}
        <View className="flex-row items-center justify-between px-5 pb-4">
          <Pressable
            onPress={vm.onOpenSearch}
            className="h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.07]"
            style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
          >
            <Search size={19} color="#fff" />
          </Pressable>

          <View className="items-center">
            <Text className="text-[11px] font-medium text-ink-muted">bem-vindo de volta</Text>
            <Text className="mt-0.5 text-base font-extrabold tracking-tight text-ink-primary">
              @{vm.profile?.username ?? 'player1'}
            </Text>
          </View>

          <Pressable
            onPress={vm.onOpenProfile}
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <AvatarBadge presetId={vm.profile?.avatarPreset} avatarUri={vm.profile?.avatarUri} size="md" />
          </Pressable>
        </View>

        <OfflineBanner visible={!vm.isOnline} />

        {/* Categories */}
        <View className="mt-2">
          <View className="mb-3 flex-row items-center justify-between px-5">
            <Text className="text-sm font-extrabold tracking-tight text-ink-primary">
              Categorias
            </Text>
            <Text className="text-[11px] font-semibold text-accent-bright">XPList • Steam</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {vm.categories.map((cat) => (
              <PillChip
                key={cat.id}
                label={cat.label}
                active={vm.activeCategoryId === cat.id}
                variant={cat.id === 'all' ? 'gold' : 'violet'}
                onPress={() => vm.onSelectCategory(cat.id)}
              />
            ))}
          </ScrollView>
        </View>

        {vm.isLoading ? (
          <View className="items-center justify-center py-24">
            <ActivityIndicator size="large" color={COLORS.accentGold} />
            <Text className="mt-3 text-xs font-medium text-ink-secondary">
              Sincronizando catálogo da Steam...
            </Text>
          </View>
        ) : (
          <>
            {/* Spotlight Hero Carousel (shown on "Todos") */}
            {vm.activeCategoryId === 'all' && vm.spotlightGames.length > 0 ? (
              <View className="mt-6">
                <FlatList
                  data={vm.spotlightGames}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={SPOTLIGHT_WIDTH + 14}
                  decelerationRate="fast"
                  keyExtractor={(item) => `spot-${item.steamAppId}`}
                  contentContainerStyle={{ paddingHorizontal: 24, gap: 14 }}
                  renderItem={({ item }) => (
                    <FeaturedSpotlightCard
                      game={item}
                      userLog={vm.logsByAppId[item.steamAppId]}
                      width={SPOTLIGHT_WIDTH}
                      onPress={() => vm.onOpenGame(item.steamAppId)}
                    />
                  )}
                />
              </View>
            ) : null}

            {/* Trending / Active Category Carousel */}
            <View className="mt-7">
              <View className="mb-3.5 flex-row items-center justify-between px-5">
                <View className="flex-row items-center gap-2">
                  <Flame size={16} color={COLORS.accentGold} />
                  <Text className="text-base font-black tracking-tight text-ink-primary">
                    {vm.activeCategoryId === 'all'
                      ? 'Em Alta na Steam'
                      : `Top ${vm.activeCategory.label}`}
                  </Text>
                </View>

                <Pressable onPress={vm.onOpenSearch}>
                  <Text className="text-xs font-semibold text-ink-secondary">Ver tudo</Text>
                </Pressable>
              </View>

              {vm.isLoadingCategory ? (
                <View className="items-center justify-center py-12">
                  <ActivityIndicator size="small" color={COLORS.accentBright} />
                </View>
              ) : vm.activeCategoryId !== 'all' ? (
                <View className="flex-row flex-wrap justify-between px-5" style={{ rowGap: 18 }}>
                  {vm.trendingGames.slice(0, 12).map((item) => (
                    <GamePosterCard
                      key={`cat-${vm.activeCategoryId}-${item.steamAppId}`}
                      game={item}
                      userLog={vm.logsByAppId[item.steamAppId]}
                      width={Math.floor((SCREEN_WIDTH - 40 - 14) / 2)}
                      onPress={() => vm.onOpenGame(item.steamAppId)}
                    />
                  ))}
                </View>
              ) : (
                <FlatList
                  data={vm.trendingGames}
                  horizontal
                  nestedScrollEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => `trend-${vm.activeCategoryId}-${item.steamAppId}`}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
                  renderItem={({ item }) => (
                    <GamePosterCard
                      game={item}
                      userLog={vm.logsByAppId[item.steamAppId]}
                      width={142}
                      onPress={() => vm.onOpenGame(item.steamAppId)}
                    />
                  )}
                />
              )}
            </View>

            {/* Specials / Promoções */}
            {vm.specialsGames.length > 0 ? (
              <View className="mt-7">
                <View className="mb-3.5 flex-row items-center justify-between px-5">
                  <View className="flex-row items-center gap-2">
                    <Tag size={15} color={COLORS.accentEmerald} />
                    <Text className="text-base font-black tracking-tight text-ink-primary">
                      Ofertas em Destaque
                    </Text>
                  </View>
                </View>

                <FlatList
                  data={vm.specialsGames}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => `spec-${item.steamAppId}`}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
                  renderItem={({ item }) => (
                    <GamePosterCard
                      game={item}
                      userLog={vm.logsByAppId[item.steamAppId]}
                      width={130}
                      onPress={() => vm.onOpenGame(item.steamAppId)}
                    />
                  )}
                />
              </View>
            ) : null}

            {/* New Games vertical list (Image 1 bottom section) */}
            {vm.newReleases.length > 0 ? (
              <View className="mt-7 px-5">
                <View className="mb-3.5 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Gamepad2 size={16} color={COLORS.accentBright} />
                    <Text className="text-base font-black tracking-tight text-ink-primary">
                      Novos Jogos
                    </Text>
                  </View>
                  <Pressable onPress={vm.onOpenSearch}>
                    <Text className="text-xs font-semibold text-ink-secondary">Explorar</Text>
                  </Pressable>
                </View>

                {vm.newReleases.slice(0, 8).map((game) => (
                  <GameListRow
                    key={`new-${game.steamAppId}`}
                    game={game}
                    userLog={vm.logsByAppId[game.steamAppId]}
                    onPress={() => vm.onOpenGame(game.steamAppId)}
                  />
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}
