import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Clock, Compass, Search, Trash2, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/config/constants';
import { GamePosterCard } from '@/components/game/GamePosterCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { useSearchViewModel } from '@/viewmodels/useSearchViewModel';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_CARD_WIDTH = Math.floor((SCREEN_WIDTH - 40 - 14) / 2);

/**
 * Explore & Live Steam Search screen with automatic offline SQLite search fallback.
 */
export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const vm = useSearchViewModel();

  const showingResults = vm.query.trim().length > 0 || vm.selectedCategory !== null;

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top + 12 }}>
      {/* Header + Search Input */}
      <View className="px-5 pb-3">
        <Text className="text-2xl font-black tracking-tight text-ink-primary">Explorar Jogos</Text>
        <Text className="mt-0.5 text-xs text-ink-secondary">
          Busque qualquer título na Steam para ver trailers, descrição e avaliar
        </Text>

        <View className="mt-4 flex-row items-center rounded-2xl border border-white/12 bg-surface px-4 py-3">
          <Search size={18} color={COLORS.inkSecondary} />
          <TextInput
            value={vm.query}
            onChangeText={vm.setQuery}
            placeholder="Ex: Elden Ring, Hollow Knight, Cyberpunk..."
            placeholderTextColor={COLORS.inkMuted}
            returnKeyType="search"
            autoCorrect={false}
            className="ml-3 flex-1 text-sm font-medium text-ink-primary"
          />
          {vm.query.length > 0 || vm.selectedCategory ? (
            <Pressable
              onPress={vm.onClearQuery}
              className="h-7 w-7 items-center justify-center rounded-full bg-white/10"
            >
              <X size={14} color="#fff" />
            </Pressable>
          ) : null}
        </View>
      </View>

      <OfflineBanner visible={!vm.isOnline} />

      {!showingResults ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 6,
            paddingBottom: insets.bottom + 115,
          }}
        >
          {/* Recent searches from SQLite */}
          {vm.recentSearches.length > 0 ? (
            <View className="mb-6">
              <View className="mb-3 flex-row items-center justify-between">
                <View className="flex-row items-center gap-1.5">
                  <Clock size={14} color={COLORS.inkSecondary} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
                    Buscas Recentes
                  </Text>
                </View>
                <Pressable
                  onPress={vm.onClearRecentSearches}
                  className="flex-row items-center gap-1"
                >
                  <Trash2 size={12} color={COLORS.inkMuted} />
                  <Text className="text-[11px] font-semibold text-ink-muted">Limpar</Text>
                </Pressable>
              </View>

              <View className="flex-row flex-wrap gap-2">
                {vm.recentSearches.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => vm.onSelectRecentSearch(term)}
                    className="rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2"
                  >
                    <Text className="text-xs font-semibold text-ink-primary">{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Browse by Genre cards */}
          <Text className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-secondary">
            Explorar por Gênero
          </Text>

          <View className="flex-row flex-wrap justify-between gap-y-3">
            {vm.categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.82}
                onPress={() => vm.onSelectCategory(cat)}
                style={{
                  width: GRID_CARD_WIDTH,
                  borderRadius: 16,
                  borderWidth: 1,
                  padding: 16,
                  borderColor: `${cat.accentColor}44`,
                  backgroundColor: `${cat.accentColor}1E`,
                }}
              >
                <View
                  className="mb-3 h-2.5 w-8 rounded-full"
                  style={{ backgroundColor: cat.accentColor }}
                />
                <Text className="text-base font-black text-ink-primary">{cat.label}</Text>
                <Text className="mt-0.5 text-[11px] font-medium text-ink-secondary">
                  Populares na Steam
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : vm.isSearching ? (
        <View className="flex-1 items-center justify-center pb-24">
          <ActivityIndicator size="large" color={COLORS.accentBright} />
          <Text className="mt-3 text-xs font-medium text-ink-secondary">
            Buscando no catálogo Steam...
          </Text>
        </View>
      ) : (
        <FlatList
          data={vm.results}
          numColumns={2}
          keyExtractor={(item) => `search-${item.steamAppId}`}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 18 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 6,
            paddingBottom: insets.bottom + 115,
          }}
          ListHeaderComponent={
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
                {vm.selectedCategory
                  ? `Categoria: ${vm.selectedCategory.label}`
                  : `Resultados (${vm.results.length})`}
              </Text>
              {vm.fromCache ? (
                <Text className="text-[11px] font-semibold text-accent-gold">Cache offline</Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            vm.hasSearched ? (
              <EmptyState
                icon={<Compass size={26} color={COLORS.accentBright} />}
                title="Nenhum jogo encontrado"
                description="Tente outro nome em inglês ou português (ex.: Elden Ring, Hades, Portal)."
                actionLabel="Limpar Busca"
                onAction={vm.onClearQuery}
                className="mt-8"
              />
            ) : undefined
          }
          renderItem={({ item }) => (
            <GamePosterCard
              game={item}
              userLog={vm.logsByAppId[item.steamAppId]}
              width={GRID_CARD_WIDTH}
              onPress={() => vm.onOpenGame(item.steamAppId)}
            />
          )}
        />
      )}
    </View>
  );
}
