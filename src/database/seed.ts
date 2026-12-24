import { eq } from 'drizzle-orm';
import { db } from './client';
import { gamesCacheTable, userProfileTable } from './schema';
import {
  getSteamHeaderUrl,
  getSteamHeroUrl,
  getSteamPosterUrl,
} from '@/utils/formatters';

interface StarterGameSeed {
  steamAppId: number;
  name: string;
  shortDescription: string;
  genres: string[];
  metacriticScore: number;
  recommendationsTotal: number;
  priceFormatted: string;
  releaseDate: string;
  feedTags: string[];
}

/**
 * Curated real Steam titles cached locally on first boot so the onboarding collage
 * and offline-first catalog work smoothly even without an internet connection.
 */
export const STARTER_GAMES_SEED: readonly StarterGameSeed[] = [
  {
    steamAppId: 1245620,
    name: 'ELDEN RING',
    shortDescription:
      'RPG de ação e fantasia nas Terras Intermédias. Explore um mundo vasto e torne-se um Lorde Elden.',
    genres: ['Ação', 'RPG'],
    metacriticScore: 94,
    recommendationsTotal: 844501,
    priceFormatted: 'R$ 274,50',
    releaseDate: '24 fev. 2022',
    feedTags: ['spotlight', 'trending'],
  },
  {
    steamAppId: 1174180,
    name: 'Red Dead Redemption 2',
    shortDescription:
      'Épico de ação e aventura da Rockstar Games ambientado no fim da era do Velho Oeste americano.',
    genres: ['Ação', 'Aventura'],
    metacriticScore: 93,
    recommendationsTotal: 615000,
    priceFormatted: 'R$ 299,90',
    releaseDate: '5 dez. 2019',
    feedTags: ['spotlight', 'trending'],
  },
  {
    steamAppId: 1086940,
    name: "Baldur's Gate 3",
    shortDescription:
      'Reúna seu grupo e retorne aos Reinos Esquecidos em uma história de amizade, traição e poder absoluto.',
    genres: ['RPG', 'Aventura', 'Estratégia'],
    metacriticScore: 96,
    recommendationsTotal: 640000,
    priceFormatted: 'R$ 199,99',
    releaseDate: '3 ago. 2023',
    feedTags: ['spotlight', 'trending'],
  },
  {
    steamAppId: 1091500,
    name: 'Cyberpunk 2077',
    shortDescription:
      'RPG de ação e aventura em mundo aberto ambientado na megalópole futurista de Night City.',
    genres: ['RPG', 'Ação'],
    metacriticScore: 86,
    recommendationsTotal: 710000,
    priceFormatted: 'R$ 199,90',
    releaseDate: '10 dez. 2020',
    feedTags: ['trending', 'specials'],
  },
  {
    steamAppId: 292030,
    name: 'The Witcher 3: Wild Hunt',
    shortDescription:
      'Você é Geralt de Rívia, mercenário matador de monstros em um continente devastado pela guerra.',
    genres: ['RPG', 'Ação'],
    metacriticScore: 93,
    recommendationsTotal: 745000,
    priceFormatted: 'R$ 129,99',
    releaseDate: '18 mai. 2015',
    feedTags: ['trending', 'specials'],
  },
  {
    steamAppId: 367520,
    name: 'Hollow Knight',
    shortDescription:
      'Forje seu próprio caminho em Hollow Knight! Uma aventura de ação épica em um vasto reino arruinado.',
    genres: ['Indie', 'Ação', 'Aventura'],
    metacriticScore: 87,
    recommendationsTotal: 350000,
    priceFormatted: 'R$ 46,99',
    releaseDate: '24 fev. 2017',
    feedTags: ['trending', 'new_releases'],
  },
  {
    steamAppId: 1145360,
    name: 'Hades',
    shortDescription:
      'Desafie o deus dos mortos enquanto você batalha para sair do Submundo neste roguelike premiado.',
    genres: ['Ação', 'Indie', 'RPG'],
    metacriticScore: 93,
    recommendationsTotal: 255000,
    priceFormatted: 'R$ 73,99',
    releaseDate: '17 set. 2020',
    feedTags: ['trending', 'new_releases'],
  },
  {
    steamAppId: 413150,
    name: 'Stardew Valley',
    shortDescription:
      'Você herdou a antiga fazenda do seu avô em Stardew Valley. Construa a vida dos seus sonhos.',
    genres: ['Indie', 'RPG', 'Simulação'],
    metacriticScore: 89,
    recommendationsTotal: 690000,
    priceFormatted: 'R$ 24,99',
    releaseDate: '26 fev. 2016',
    feedTags: ['specials', 'new_releases'],
  },
  {
    steamAppId: 1817070,
    name: "Marvel's Spider-Man Remastered",
    shortDescription:
      'Os mundos de Peter Parker e do Homem-Aranha colidem em uma história original cheia de ação em Nova York.',
    genres: ['Ação', 'Aventura'],
    metacriticScore: 87,
    recommendationsTotal: 78000,
    priceFormatted: 'R$ 249,90',
    releaseDate: '12 ago. 2022',
    feedTags: ['spotlight', 'new_releases'],
  },
];

export async function seedDatabaseIfNeeded(): Promise<void> {
  const now = Date.now();

  const existingProfile = await db
    .select()
    .from(userProfileTable)
    .where(eq(userProfileTable.id, 1))
    .limit(1);

  if (existingProfile.length === 0) {
    await db.insert(userProfileTable).values({
      id: 1,
      displayName: 'Player One',
      username: 'player1',
      bio: 'Meu diário pessoal de jogos, reviews e favoritos.',
      location: 'Brasil',
      avatarPreset: 'cyber',
      bannerGameId: 1245620,
      favoriteGenresJson: JSON.stringify(['Ação', 'RPG', 'Indie']),
      onboardingCompleted: false,
      updatedAt: now,
    });
  }

  for (const seed of STARTER_GAMES_SEED) {
    await db
      .insert(gamesCacheTable)
      .values({
        steamAppId: seed.steamAppId,
        name: seed.name,
        shortDescription: seed.shortDescription,
        detailedDescription: seed.shortDescription,
        posterUrl: getSteamPosterUrl(seed.steamAppId),
        headerImageUrl: getSteamHeaderUrl(seed.steamAppId),
        heroImageUrl: getSteamHeroUrl(seed.steamAppId),
        genresJson: JSON.stringify(seed.genres),
        developersJson: '[]',
        publishersJson: '[]',
        releaseDate: seed.releaseDate,
        metacriticScore: seed.metacriticScore,
        recommendationsTotal: seed.recommendationsTotal,
        priceFormatted: seed.priceFormatted,
        discountPercent: 0,
        isFree: false,
        platformsJson: JSON.stringify({ windows: true, mac: false, linux: false }),
        moviesJson: '[]',
        screenshotsJson: '[]',
        feedTagsJson: JSON.stringify(seed.feedTags),
        detailsFetchedAt: null,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: gamesCacheTable.steamAppId });
  }
}
