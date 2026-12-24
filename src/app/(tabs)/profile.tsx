import React from 'react';
import { Dimensions, Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bookmark,
  Camera,
  Clock,
  Edit3,
  Gamepad2,
  MapPin,
  MessageSquare,
  Star,
  Trophy,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, MAX_SHOWCASE_GAMES } from '@/config/constants';
import { GamePosterCard } from '@/components/game/GamePosterCard';
import { EditProfileModal } from '@/components/profile/EditProfileModal';
import { ReviewCard } from '@/components/profile/ReviewCard';
import { AvatarBadge } from '@/components/ui/AvatarBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/utils/cn';
import { formatHours, formatRating } from '@/utils/formatters';
import { useProfileViewModel, type ProfileTabKey } from '@/viewmodels/useProfileViewModel';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SHOWCASE_W = Math.floor((SCREEN_WIDTH - 40 - 20) / 3);
const GRID_W = Math.floor((SCREEN_WIDTH - 40 - 14) / 2);

const PROFILE_TABS: { key: ProfileTabKey; label: string }[] = [
  { key: 'vitrine', label: 'Vitrine' },
  { key: 'jogados', label: 'Jogados' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'backlog', label: 'Quero Jogar' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const vm = useProfileViewModel();

  const tabContent: Record<ProfileTabKey, () => React.ReactNode> = {
    vitrine: () => (
      <>
        <View className="mb-3.5 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Trophy size={15} color={COLORS.accentGold} />
            <Text className="text-base font-black text-ink-primary">
              Minha Vitrine ({vm.showcaseGames.length}/{MAX_SHOWCASE_GAMES})
            </Text>
          </View>
          <Pressable onPress={vm.onExploreToShowcase}>
            <Text className="text-xs font-bold text-accent-bright">+ Adicionar</Text>
          </Pressable>
        </View>

        {vm.showcaseGames.length === 0 ? (
          <EmptyState
            icon={<Trophy size={26} color={COLORS.accentGold} />}
            title="Monte sua Vitrine de Jogos"
            description='Abra qualquer jogo da Steam e ative "Exibir na Vitrine do Perfil" para destacar seus favoritos aqui.'
            actionLabel="Escolher Jogos"
            onAction={vm.onExploreToShowcase}
          />
        ) : (
          <View className="flex-row flex-wrap gap-2.5">
            {vm.showcaseGames.map((entry) => (
              <View key={`show-${entry.steamAppId}`} style={{ width: SHOWCASE_W }}>
                <GamePosterCard game={entry.game} userLog={entry} width={SHOWCASE_W} onPress={() => vm.onOpenGame(entry.steamAppId)} />
                <Pressable
                  onPress={() => vm.onUnpinShowcase(entry.steamAppId)}
                  className="absolute right-1.5 top-1.5 h-6 w-6 items-center justify-center rounded-full bg-black/75"
                  hitSlop={6}
                >
                  <X size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {vm.reviewedGames.length > 0 ? (
          <View className="mt-7">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-base font-black text-ink-primary">Últimas Reviews</Text>
              <Pressable onPress={() => vm.onSelectTab('reviews')}>
                <Text className="text-xs font-semibold text-ink-secondary">Ver todas</Text>
              </Pressable>
            </View>
            {vm.reviewedGames.slice(0, 3).map((entry) => (
              <ReviewCard key={`rp-${entry.steamAppId}`} entry={entry} onPress={() => vm.onOpenGame(entry.steamAppId)} />
            ))}
          </View>
        ) : null}
      </>
    ),

    jogados: () =>
      vm.playedGames.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 size={26} color={COLORS.accentCyan} />}
          title="Nenhum jogo jogado ainda"
          description="Registre o que você está jogando ou já zerou para construir seu histórico gamer."
          actionLabel="Buscar Jogos"
          onAction={vm.onExploreToShowcase}
        />
      ) : (
        <View className="flex-row flex-wrap justify-between" style={{ rowGap: 18 }}>
          {vm.playedGames.map((entry) => (
            <GamePosterCard key={`pl-${entry.steamAppId}`} game={entry.game} userLog={entry} width={GRID_W} onPress={() => vm.onOpenGame(entry.steamAppId)} />
          ))}
        </View>
      ),

    reviews: () =>
      vm.reviewedGames.length === 0 ? (
        <EmptyState
          icon={<MessageSquare size={26} color={COLORS.accentBright} />}
          title="Nenhuma review escrita"
          description="Escreva suas impressões sobre cada jogo — tudo fica salvo offline no seu perfil."
          actionLabel="Avaliar um Jogo"
          onAction={vm.onExploreToShowcase}
        />
      ) : (
        vm.reviewedGames.map((entry) => (
          <ReviewCard key={`rv-${entry.steamAppId}`} entry={entry} onPress={() => vm.onOpenGame(entry.steamAppId)} />
        ))
      ),

    backlog: () =>
      vm.backlogGames.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={26} color={COLORS.accentGold} />}
          title="Fila de jogos vazia"
          description="Adicione jogos que você quer jogar em breve para não perder nenhuma recomendação."
          actionLabel="Descobrir Jogos"
          onAction={vm.onExploreToShowcase}
        />
      ) : (
        <View className="flex-row flex-wrap justify-between" style={{ rowGap: 18 }}>
          {vm.backlogGames.map((entry) => (
            <GamePosterCard key={`bl-${entry.steamAppId}`} game={entry.game} userLog={entry} width={GRID_W} onPress={() => vm.onOpenGame(entry.steamAppId)} />
          ))}
        </View>
      ),
  };

  const statsRow = [
    { label: 'Jogos', value: vm.stats.totalGames, color: 'text-ink-primary' },
    { label: 'Zerados', value: vm.stats.completedGames, color: 'text-accent-emerald' },
    { label: 'Reviews', value: vm.stats.totalReviews, color: 'text-accent-gold' },
  ];

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 115 }}>
        {/* Banner */}
        <View style={{ height: 205 + insets.top }} className="w-full overflow-hidden bg-surface">
          <Image source={{ uri: vm.bannerImageUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={250} cachePolicy="memory-disk" />
          <LinearGradient colors={['rgba(9,11,22,0.35)', 'rgba(9,11,22,0.45)', COLORS.canvas]} locations={[0, 0.55, 1]} style={{ position: 'absolute', inset: 0 }} />

          <View style={{ paddingTop: insets.top + 10 }} className="absolute left-5 right-5 top-0 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1.5">
              <Gamepad2 size={14} color={COLORS.accentGold} />
              <Text className="text-[11px] font-extrabold tracking-wider text-white">XPLIST</Text>
            </View>
            <Pressable onPress={() => vm.setEditModalVisible(true)} className="flex-row items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3.5 py-2">
              <Edit3 size={13} color="#fff" />
              <Text className="text-xs font-bold text-white">Editar Perfil</Text>
            </Pressable>
          </View>
        </View>

        {/* Identity Card */}
        <View className="-mt-16 px-5">
          <View className="items-center rounded-[30px] border border-white/10 bg-surface/92 px-5 pb-6 pt-14">
            <Pressable
              onPress={vm.onChangeAvatarPhoto}
              className="absolute -top-12 rounded-full p-1"
              style={{
                backgroundColor: COLORS.canvas,
                shadowColor: COLORS.accent,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.55,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <AvatarBadge presetId={vm.profile?.avatarPreset} avatarUri={vm.profile?.avatarUri} size="xl" />
              <View className="absolute bottom-1 right-1 h-8 w-8 items-center justify-center rounded-full border-2 border-canvas bg-accent">
                <Camera size={14} color="#fff" />
              </View>
            </Pressable>

            <Text className="text-xl font-black tracking-tight text-ink-primary">{vm.profile?.displayName ?? 'Player One'}</Text>
            <Text className="mt-0.5 text-sm font-bold text-accent-bright">@{vm.profile?.username ?? 'player1'}</Text>

            {vm.profile?.location ? (
              <View className="mt-1.5 flex-row items-center gap-1">
                <MapPin size={12} color={COLORS.inkMuted} />
                <Text className="text-xs text-ink-muted">{vm.profile.location}</Text>
              </View>
            ) : null}

            {vm.profile?.bio ? (
              <Text className="mt-2.5 text-center text-xs leading-5 text-ink-secondary">{vm.profile.bio}</Text>
            ) : null}

            <View className="mt-4 flex-row flex-wrap justify-center gap-2">
              {vm.highlightPills.map((pill) => (
                <Pressable
                  key={pill.id}
                  onPress={() => pill.steamAppId && vm.onOpenGame(pill.steamAppId)}
                  className="rounded-full px-3.5 py-1.5"
                  style={{ backgroundColor: pill.color }}
                >
                  <Text className={cn('text-[11px] font-extrabold', pill.color === '#F5B731' ? 'text-canvas-deep' : 'text-white')}>
                    {pill.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-6 w-full flex-row items-center justify-around border-t border-white/10 pt-5">
              {statsRow.map((stat) => (
                <View key={stat.label} className="items-center">
                  <Text className="text-[11px] font-medium text-ink-muted">{stat.label}</Text>
                  <Text className={cn('mt-0.5 text-xl font-black', stat.color)}>{stat.value}</Text>
                </View>
              ))}
            </View>

            <View className="mt-4 flex-row items-center gap-4 rounded-2xl bg-white/[0.04] px-4 py-2">
              <View className="flex-row items-center gap-1.5">
                <Star size={13} color={COLORS.accentGold} fill={COLORS.accentGold} />
                <Text className="text-xs font-bold text-ink-secondary">Média {formatRating(vm.stats.averageRating)}</Text>
              </View>
              <View className="h-3 w-[1px] bg-white/15" />
              <View className="flex-row items-center gap-1.5">
                <Clock size={13} color={COLORS.accentCyan} />
                <Text className="text-xs font-bold text-ink-secondary">{formatHours(vm.stats.totalHours)} jogadas</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Sub-Tabs */}
        <View className="mt-6 flex-row justify-around border-b border-white/10 px-4">
          {PROFILE_TABS.map((tab) => {
            const active = vm.activeTab === tab.key;
            return (
              <Pressable key={tab.key} onPress={() => vm.onSelectTab(tab.key)} className="items-center px-2 pb-3">
                <Text className={cn('text-xs font-extrabold', active ? 'text-ink-primary' : 'text-ink-muted')}>{tab.label}</Text>
                <View className={cn('mt-2 h-0.5 w-8 rounded-full', active ? 'bg-accent-bright' : 'bg-transparent')} />
              </Pressable>
            );
          })}
        </View>

        <View className="mt-5 px-5">{tabContent[vm.activeTab]()}</View>
      </ScrollView>

      <EditProfileModal
        visible={vm.editModalVisible}
        profile={vm.profile}
        isSaving={vm.isSaving}
        onClose={() => vm.setEditModalVisible(false)}
        onSave={vm.onSaveProfile}
      />
    </View>
  );
}
