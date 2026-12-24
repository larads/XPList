import { describe, expect, it } from 'vitest';
import {
  dedupeAndFilterFeaturedItems,
  mapAppDetailsToDomain,
  mapMovieDtoToDomain,
  mapSearchItemToSummary,
} from './steamMapper';

describe('steamMapper', () => {
  it('filters out non-app subscription bundles and deduplicates featured items', () => {
    const items = dedupeAndFilterFeaturedItems(
      [
        { id: 1245620, type: 0, name: 'ELDEN RING', final_price: 17842, discount_percent: 35 },
        { id: 54029, type: 1, name: 'Prime Upgrade Bundle', final_price: 7499 },
        { id: 1245620, type: 0, name: 'ELDEN RING Duplicate', final_price: 17842 },
        { id: 1174180, type: 0, name: 'Red Dead Redemption 2', final_price: 7497 },
      ],
      'trending',
    );

    expect(items).toHaveLength(2);
    expect(items.map((g) => g.steamAppId)).toEqual([1245620, 1174180]);
    expect(items[0].discountPercent).toBe(35);
    expect(items[0].feedTags).toEqual(['trending']);
  });

  it('prefers HLS h264 stream when mapping Steam trailers and falls back to MP4', () => {
    const hlsMovie = mapMovieDtoToDomain({
      id: 1,
      name: 'Launch Trailer',
      thumbnail: 'http://cdn.steam.test/thumb.jpg',
      hls_h264: 'https://video.akamai.steamstatic.com/master.m3u8',
      mp4: { max: 'https://video.akamai.steamstatic.com/movie.mp4' },
      highlight: true,
    });

    expect(hlsMovie).toEqual({
      id: 1,
      name: 'Launch Trailer',
      thumbnail: 'https://cdn.steam.test/thumb.jpg',
      streamUrl: 'https://video.akamai.steamstatic.com/master.m3u8',
      format: 'hls',
      highlight: true,
    });

    const mp4Movie = mapMovieDtoToDomain({
      id: 2,
      name: 'Legacy Trailer',
      thumbnail: 'https://cdn.steam.test/thumb2.jpg',
      mp4: { '480': 'http://cdn.steam.test/movie480.mp4' },
    });

    expect(mp4Movie?.format).toBe('mp4');
    expect(mp4Movie?.streamUrl).toBe('https://cdn.steam.test/movie480.mp4');
  });

  it('maps full Steam appdetails payload including sanitized description, movies, and screenshots', () => {
    const detail = mapAppDetailsToDomain({
      type: 'game',
      name: '  ELDEN RING  ',
      steam_appid: 1245620,
      is_free: false,
      short_description: 'RPG de <strong>ação</strong> &amp; fantasia.',
      about_the_game:
        '<video><source src="x.mp4"/></video><p>Ergue-te, Maculado.</p><ul><li>Mundo vasto</li></ul>',
      developers: ['FromSoftware, Inc.'],
      publishers: ['Bandai Namco'],
      metacritic: { score: 94 },
      recommendations: { total: 844501 },
      genres: [
        { id: '1', description: 'Ação' },
        { id: '3', description: 'RPG' },
      ],
      release_date: { coming_soon: false, date: '24 fev. 2022' },
      price_overview: {
        currency: 'BRL',
        initial: 27450,
        final: 17842,
        discount_percent: 35,
        final_formatted: 'R$ 178,42',
      },
      movies: [
        {
          id: 99,
          name: 'Accolades Trailer',
          thumbnail: 'https://steam.test/t.jpg',
          hls_h264: 'https://steam.test/hls.m3u8',
          highlight: true,
        },
      ],
      screenshots: [
        {
          id: 0,
          path_thumbnail: 'https://steam.test/ss_thumb.jpg',
          path_full: 'https://steam.test/ss_full.jpg',
        },
      ],
    });

    expect(detail.name).toBe('ELDEN RING');
    expect(detail.shortDescription).toBe('RPG de ação & fantasia.');
    expect(detail.detailedDescription).toContain('Ergue-te, Maculado.');
    expect(detail.detailedDescription).toContain('• Mundo vasto');
    expect(detail.detailedDescription).not.toContain('<video>');
    expect(detail.metacriticScore).toBe(94);
    expect(detail.recommendationsTotal).toBe(844501);
    expect(detail.movies).toHaveLength(1);
    expect(detail.screenshots).toHaveLength(1);
    expect(detail.priceFormatted).toBe('R$ 178,42');
  });

  it('maps storesearch item computing discount percentage and metascore', () => {
    const summary = mapSearchItemToSummary({
      type: 'app',
      id: 1245620,
      name: 'ELDEN RING',
      metascore: '94',
      price: { currency: 'BRL', initial: 20000, final: 10000 },
      platforms: { windows: true, mac: false, linux: false },
    });

    expect(summary.metacriticScore).toBe(94);
    expect(summary.discountPercent).toBe(50);
    expect(summary.platforms.windows).toBe(true);
  });
});
