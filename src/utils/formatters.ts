import { STEAM_CONFIG } from '@/config/constants';

const cdnAsset = (appId: number, file: string) =>
  `${STEAM_CONFIG.CDN_BASE_URL}/${appId}/${file}`;

export const getSteamPosterUrl = (appId: number) => cdnAsset(appId, 'library_600x900_2x.jpg');
export const getSteamPosterFallbackUrl = (appId: number) => cdnAsset(appId, 'library_600x900.jpg');
export const getSteamHeroUrl = (appId: number) => cdnAsset(appId, 'library_hero.jpg');
export const getSteamHeaderUrl = (appId: number) => cdnAsset(appId, 'header.jpg');

const COMPACT_UNITS = [
  { threshold: 1_000_000, suffix: 'M' },
  { threshold: 1_000, suffix: 'K' },
] as const;

export function formatCompactNumber(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—';
  const unit = COMPACT_UNITS.find((u) => value >= u.threshold);
  return unit
    ? `${(value / unit.threshold).toFixed(1).replace(/\.0$/, '')}${unit.suffix}`
    : String(value);
}

export function formatSteamPriceCents(
  cents: number | null | undefined,
  currency = 'BRL',
): string | null {
  if (cents == null) return null;
  if (cents === 0) return 'Gratuito';
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(amount);
  } catch {
    return `R$ ${amount.toFixed(2).replace('.', ',')}`;
  }
}

export const formatRating = (rating: number | null | undefined): string =>
  rating == null ? '—' : rating.toFixed(1);

export const formatHours = (hours: number | null | undefined): string =>
  !hours || hours <= 0
    ? '0h'
    : hours < 10
      ? `${hours.toFixed(1).replace(/\.0$/, '')}h`
      : `${Math.round(hours)}h`;

const RELATIVE_UNITS = [
  { max: 60_000, format: () => 'Agora' },
  { max: 3_600_000, format: (ms: number) => `há ${Math.floor(ms / 60_000)}min` },
  { max: 86_400_000, format: (ms: number) => `há ${Math.floor(ms / 3_600_000)}h` },
  { max: 604_800_000, format: (ms: number) => `há ${Math.floor(ms / 86_400_000)}d` },
] as const;

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const bucket = RELATIVE_UNITS.find((u) => diffMs < u.max);
  return (
    bucket?.format(diffMs) ??
    new Date(timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
  );
}

export const normalizeUsername = (raw: string): string =>
  raw.trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9._-]/g, '') || 'player1';
